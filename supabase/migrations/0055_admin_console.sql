-- Suspension is independent of the KYB review state machine (kyb_status
-- stays the historical "was this vendor approved" record) so suspending
-- and reinstating a verified vendor never touches their KYB history.
alter table public.vendors add column suspended_at timestamptz;

-- The one authoritative gate for every redemption regardless of caller —
-- staff-membership checks alone (is_vendor_staff) never looked at
-- suspension status at all. Inserted right after the staff-membership
-- check, before any rate-limit/lock work, so a suspended vendor's staff
-- never even reaches the gift/token row locks.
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

  if exists (select 1 from public.vendors where id = p_vendor_id and suspended_at is not null) then
    raise exception 'This vendor is suspended';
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

-- Admin-managed reference data for future region-gated features — same
-- posture as tier_entitlements: public read of active rows, no client write.
create table public.regions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.regions enable row level security;
create policy "regions_select_active" on public.regions for select using (active or public.is_admin());
-- Same defense-in-depth cleanup as migration 0052: no INSERT/UPDATE/DELETE
-- policy exists on this table, so these grants are stale by default —
-- revoking them now keeps a future accidental permissive policy from
-- opening this table up on its own.
revoke insert, update, delete on public.regions from authenticated, anon;

-- list_public_vendors (0054) predates suspended_at — exclude suspended
-- vendors from the browse list too, not just the booking-creation check,
-- so a member never sees a venue they'd be rejected from at booking time.
create or replace function app.list_public_vendors(p_category text)
returns table (
  id uuid, name text, category text, hours jsonb, photo_urls text[]
)
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select v.id, v.name, v.category, v.hours, v.photo_urls
  from public.vendors v
  where v.category = p_category
    and v.kyb_status = 'verified'
    and v.suspended_at is null
    and (select u.current_tier from public.users u where u.id = auth.uid()) = any (v.tier_eligibility);
$$;
