-- app.redeem recorded discount_applied but never actually subtracted it
-- before computing drawdown — "apply the vendor's offer" had no effect on
-- what was actually drawn from the pooled balance. Fixed: drawdown is now
-- computed against (bill_amount - discount_applied), bill_amount itself
-- stays the gross/pre-discount figure for the receipt record.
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
  v_effective_bill numeric;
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

  v_effective_bill := greatest(p_bill_amount - coalesce(p_discount_applied, 0), 0);
  v_drawdown := least(v_effective_bill, v_gift.balance);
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
-- app.get_active_vendor_offer: picks the best-matching live offer for a
-- vendor + tier (tier-specific beats a generic all-tiers offer; an unset
-- active_window means "always on"). service_role only — looked up by the
-- redemption preview/confirm Edge Functions, never directly by a client.
-- ---------------------------------------------------------------------
create or replace function app.get_active_vendor_offer(p_vendor_id uuid, p_tier public.tier)
returns public.vendor_offers
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select *
  from public.vendor_offers
  where vendor_id = p_vendor_id
    and (tier_target = p_tier or tier_target is null)
    and (active_window is null or active_window @> now())
  order by (tier_target is not null) desc, created_at desc
  limit 1;
$$;

revoke all on function app.get_active_vendor_offer(uuid, public.tier) from public;
grant execute on function app.get_active_vendor_offer(uuid, public.tier) to service_role;
