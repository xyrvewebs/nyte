-- Functions that perform an actual balance change live in their own "app"
-- schema, separate from the "public" schema's tables/catalog helpers, so
-- the set of privileged mutation entry points is easy to audit in one
-- place. Exposed to PostgREST via supabase/config.toml's [api] schemas.
create schema if not exists app;
grant usage on schema app to authenticated, service_role;

-- ---------------------------------------------------------------------
-- app.redeem: a vendor-staff (or owner) scan that draws down a gift's
-- escrow balance. Callable directly by an authenticated vendor user via
-- RPC — the function does its own authorization check since SECURITY
-- DEFINER bypasses RLS entirely. staff_id is derived from auth.uid(), not
-- accepted as a parameter, so one staff member can't attribute a scan to
-- another.
-- ---------------------------------------------------------------------
create or replace function app.redeem(
  p_gift_id uuid,
  p_token text,
  p_vendor_id uuid,
  p_bill_amount numeric,
  p_idempotency_key text,
  p_discount_applied numeric default 0
) returns public.redemptions
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_gift public.gifts;
  v_token public.redemption_tokens;
  v_redemption public.redemptions;
  v_staff_id uuid;
  v_drawdown numeric;
  v_new_balance numeric;
begin
  if not public.is_vendor_staff(p_vendor_id) then
    raise exception 'Not authorized to redeem for this vendor';
  end if;

  if not public.check_rate_limit('redeem:vendor:' || p_vendor_id::text, 30, interval '1 minute') then
    raise exception 'Rate limit exceeded for this vendor, try again shortly';
  end if;

  select id into v_staff_id
  from public.vendor_staff
  where vendor_id = p_vendor_id and user_id = auth.uid();

  if v_staff_id is not null
     and not public.check_rate_limit('redeem:staff:' || v_staff_id::text, 10, interval '1 minute') then
    raise exception 'Rate limit exceeded for this staff member, try again shortly';
  end if;

  -- Idempotent replay: if this exact attempt already landed, return the
  -- stored row unchanged rather than touching the gift balance again.
  select * into v_redemption from public.redemptions where idempotency_key = p_idempotency_key;
  if found then
    if v_redemption.gift_id <> p_gift_id or v_redemption.vendor_id <> p_vendor_id then
      raise exception 'idempotency_key % was already used for a different redemption', p_idempotency_key;
    end if;
    return v_redemption;
  end if;

  select * into v_gift from public.gifts where id = p_gift_id for update;
  if not found then
    raise exception 'Gift not found';
  end if;

  if v_gift.status in ('draft', 'canceled', 'expired', 'refunded', 'redeemed') then
    raise exception 'Gift is not redeemable in status %', v_gift.status;
  end if;

  if v_gift.balance <= 0 then
    raise exception 'Gift has no remaining balance';
  end if;

  select * into v_token
  from public.redemption_tokens
  where gift_id = p_gift_id and token = p_token
  for update;

  if not found then
    raise exception 'Invalid redemption token';
  end if;

  if v_token.used_at is not null then
    raise exception 'Redemption token has already been used';
  end if;

  if v_token.expires_at <= now() then
    raise exception 'Redemption token has expired';
  end if;

  v_drawdown := least(p_bill_amount, v_gift.balance);
  v_new_balance := v_gift.balance - v_drawdown;

  insert into public.redemptions (
    gift_id, vendor_id, staff_id, bill_amount, discount_applied,
    drawdown_amount, idempotency_key, status
  ) values (
    p_gift_id, p_vendor_id, v_staff_id, p_bill_amount, p_discount_applied,
    v_drawdown, p_idempotency_key, 'approved'
  )
  on conflict (idempotency_key) do nothing
  returning * into v_redemption;

  if not found then
    -- Lost a race with a concurrent identical request: its row is the
    -- source of truth, and the side effects below must not double-apply.
    select * into v_redemption from public.redemptions where idempotency_key = p_idempotency_key;
    return v_redemption;
  end if;

  update public.redemption_tokens set used_at = now() where id = v_token.id;

  update public.gifts
  set balance = v_new_balance,
      status = case when v_new_balance <= 0 then 'redeemed' else status end,
      updated_at = now()
  where id = p_gift_id;

  insert into public.ledger_entries (gift_id, type, amount, currency, balance_after, ref)
  values (p_gift_id, 'redemption', -v_drawdown, v_gift.balance_currency, v_new_balance, v_redemption.id::text);

  return v_redemption;
end;
$$;

revoke all on function app.redeem(uuid, text, uuid, numeric, text, numeric) from public;
grant execute on function app.redeem(uuid, text, uuid, numeric, text, numeric) to authenticated;

-- ---------------------------------------------------------------------
-- app.record_contribution: credits a gift's escrow balance once a Stripe
-- payment has actually succeeded. service-role only — called from the
-- contribution Edge Function after the webhook confirms payment, never
-- directly by a member's session.
-- ---------------------------------------------------------------------
create or replace function app.record_contribution(
  p_gift_id uuid,
  p_contributor_id uuid,
  p_fiat_amount numeric,
  p_source_currency text,
  p_source_method text,
  p_processor_ref text,
  p_note text default null
) returns public.contributions
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_gift public.gifts;
  v_contribution public.contributions;
  v_new_balance numeric;
  v_new_status public.gift_status;
begin
  if not public.check_rate_limit('contribute:gift:' || p_gift_id::text, 60, interval '1 minute') then
    raise exception 'Rate limit exceeded for this gift, try again shortly';
  end if;

  insert into public.contributions (
    gift_id, contributor_id, fiat_amount, source_currency, source_method,
    processor_ref, note, status
  ) values (
    p_gift_id, p_contributor_id, p_fiat_amount, p_source_currency, p_source_method,
    p_processor_ref, p_note, 'succeeded'
  )
  on conflict (processor_ref) do nothing
  returning * into v_contribution;

  if not found then
    -- Already recorded (retried webhook delivery) — no-op, do not credit twice.
    select * into v_contribution from public.contributions where processor_ref = p_processor_ref;
    return v_contribution;
  end if;

  select * into v_gift from public.gifts where id = p_gift_id for update;
  if not found then
    raise exception 'Gift not found';
  end if;

  if p_source_currency <> v_gift.balance_currency then
    raise exception 'Currency mismatch: gift is in %, contribution is in %',
      v_gift.balance_currency, p_source_currency;
  end if;

  v_new_balance := v_gift.balance + p_fiat_amount;
  v_new_status := case
    when v_new_balance >= v_gift.target_amount then 'funded'
    when v_gift.status = 'draft' then 'funding'
    else v_gift.status
  end;

  update public.gifts
  set balance = v_new_balance, status = v_new_status, updated_at = now()
  where id = p_gift_id;

  insert into public.ledger_entries (gift_id, type, amount, currency, balance_after, ref)
  values (p_gift_id, 'contribution', p_fiat_amount, p_source_currency, v_new_balance, v_contribution.id::text);

  return v_contribution;
end;
$$;

revoke all on function app.record_contribution(uuid, uuid, numeric, text, text, text, text) from public;
grant execute on function app.record_contribution(uuid, uuid, numeric, text, text, text, text) to service_role;

-- ---------------------------------------------------------------------
-- app.accrue_nytecoin: earns NYTECoin for a user based on their current
-- tier's multiplier. service-role only — called from booking/redemption
-- Edge Functions, never directly by a member (no self-crediting).
-- ---------------------------------------------------------------------
create or replace function app.accrue_nytecoin(
  p_user_id uuid,
  p_base_amount numeric,
  p_source_ref text
) returns public.nytecoin_ledger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_multiplier numeric;
  v_amount numeric;
  v_prev_balance numeric;
  v_new_balance numeric;
  v_entry public.nytecoin_ledger;
begin
  if not public.check_rate_limit('accrue:user:' || p_user_id::text, 50, interval '1 minute') then
    raise exception 'Rate limit exceeded for this user, try again shortly';
  end if;

  select * into v_entry from public.nytecoin_ledger where source_ref = p_source_ref;
  if found then
    return v_entry;
  end if;

  -- Serializes concurrent accruals for the same user so balance_after
  -- stays correct; released automatically at transaction end.
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));

  select (value::text)::numeric into v_multiplier
  from public.tier_entitlements
  where tier = (select current_tier from public.users where id = p_user_id)
    and feature_key = 'nytecoin_multiplier';

  if v_multiplier is null then
    raise exception 'No NYTECoin multiplier found for user % (no active tier?)', p_user_id;
  end if;

  select coalesce(balance_after, 0) into v_prev_balance
  from public.nytecoin_ledger
  where user_id = p_user_id
  order by created_at desc, id desc
  limit 1;

  v_amount := round(p_base_amount * v_multiplier, 2);
  v_new_balance := coalesce(v_prev_balance, 0) + v_amount;

  insert into public.nytecoin_ledger (user_id, type, amount, multiplier, source_ref, balance_after)
  values (p_user_id, 'earn', v_amount, v_multiplier, p_source_ref, v_new_balance)
  on conflict (source_ref) do nothing
  returning * into v_entry;

  if not found then
    select * into v_entry from public.nytecoin_ledger where source_ref = p_source_ref;
  end if;

  return v_entry;
end;
$$;

revoke all on function app.accrue_nytecoin(uuid, numeric, text) from public;
grant execute on function app.accrue_nytecoin(uuid, numeric, text) to service_role;
