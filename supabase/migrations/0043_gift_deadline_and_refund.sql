create type public.gift_deadline_behavior as enum ('activate_partial', 'require_full');

alter table public.gifts
  add column deadline_behavior public.gift_deadline_behavior not null default 'require_full',
  add column activated_at timestamptz;

-- ---------------------------------------------------------------------
-- app.record_refund: credits back one contribution's worth of a gift's
-- escrow balance once Stripe has actually refunded the underlying
-- payment. Mirrors app.record_contribution's idempotency shape (keyed on
-- the Stripe refund id) and append-only ledger pattern. service_role
-- only — called from check-gift-deadlines after stripe.refunds.create
-- succeeds, once per contribution being refunded. Does not touch
-- gifts.status; the caller sets that once after refunding every
-- contribution tied to the gift.
-- ---------------------------------------------------------------------
create or replace function app.record_refund(
  p_gift_id uuid,
  p_contribution_id uuid,
  p_processor_ref text
) returns public.ledger_entries
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_gift public.gifts;
  v_contribution public.contributions;
  v_new_balance numeric;
  v_entry public.ledger_entries;
begin
  select * into v_contribution
  from public.contributions
  where id = p_contribution_id and gift_id = p_gift_id
  for update;

  if not found then
    raise exception 'Contribution % not found for gift %', p_contribution_id, p_gift_id;
  end if;

  if v_contribution.status = 'refunded' then
    -- Idempotent replay: already recorded, return the existing ledger row.
    select * into v_entry
    from public.ledger_entries
    where gift_id = p_gift_id and ref = p_processor_ref;
    return v_entry;
  end if;

  select * into v_gift from public.gifts where id = p_gift_id for update;
  if not found then
    raise exception 'Gift not found';
  end if;

  v_new_balance := greatest(v_gift.balance - v_contribution.fiat_amount, 0);

  insert into public.ledger_entries (gift_id, type, amount, currency, balance_after, ref)
  values (
    p_gift_id, 'refund', -v_contribution.fiat_amount, v_contribution.source_currency,
    v_new_balance, p_processor_ref
  )
  on conflict (gift_id, ref) do nothing
  returning * into v_entry;

  if not found then
    select * into v_entry from public.ledger_entries where gift_id = p_gift_id and ref = p_processor_ref;
    return v_entry;
  end if;

  update public.contributions set status = 'refunded' where id = p_contribution_id;
  update public.gifts set balance = v_new_balance, updated_at = now() where id = p_gift_id;

  return v_entry;
end;
$$;

revoke all on function app.record_refund(uuid, uuid, text) from public;
grant execute on function app.record_refund(uuid, uuid, text) to service_role;
