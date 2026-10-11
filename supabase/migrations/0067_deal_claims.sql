-- A member's claim on a deal (0066). No money moves through NYTE: the claim
-- is a one-time code the member shows at the venue, where they pay the
-- vendor directly. Written only by app.claim_deal / app.redeem_deal_claim
-- via the claim-deal and redeem-deal-claim Edge Functions (service_role).
create type public.deal_claim_status as enum ('claimed', 'redeemed');

create table public.deal_claims (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.deals (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  -- QR payload. 122 random bits — unguessable, so scanning can't be brute-forced.
  code text not null unique default 'deal_' || replace(gen_random_uuid()::text, '-', ''),
  -- Client-generated per Claim tap; makes a retried request a no-op.
  request_id uuid not null,
  status public.deal_claim_status not null default 'claimed',
  claimed_at timestamptz not null default now(),
  redeemed_at timestamptz,
  redeemed_by uuid references public.users (id) on delete set null,
  unique (user_id, request_id)
);

create index deal_claims_deal_id_idx on public.deal_claims (deal_id);
create index deal_claims_user_id_idx on public.deal_claims (user_id);
create index deal_claims_redeemed_by_idx on public.deal_claims (redeemed_by);

alter table public.deal_claims enable row level security;

create policy "deal_claims_select" on public.deal_claims
  for select using (
    user_id = (select auth.uid())
    or exists (
      select 1 from public.deals d
      where d.id = deal_claims.deal_id and public.is_vendor_staff(d.vendor_id)
    )
    or public.is_admin()
  );

revoke insert, update, delete on public.deal_claims from authenticated, anon;

-- ---------------------------------------------------------------------
-- app.claim_deal: enforces availability, tier, per-member limit and the
-- inventory cap atomically.
-- ---------------------------------------------------------------------
create or replace function app.claim_deal(p_user_id uuid, p_deal_id uuid, p_request_id uuid)
returns public.deal_claims
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_deal public.deals;
  v_claim public.deal_claims;
  v_tier public.tier;
begin
  -- Row lock serializes every claim on this deal, so the counts below can't
  -- both pass for the last voucher (or a member's last allowed claim).
  select * into v_deal from public.deals where id = p_deal_id for update;
  if not found then
    raise exception 'Deal not found';
  end if;

  -- Idempotent replay, checked under the lock so a concurrent duplicate
  -- sees the first request's row instead of tripping the limit check.
  select * into v_claim from public.deal_claims
  where user_id = p_user_id and request_id = p_request_id;
  if found then
    if v_claim.deal_id <> p_deal_id then
      raise exception 'request_id was already used for a different deal';
    end if;
    return v_claim;
  end if;

  if not v_deal.active or v_deal.expires_at <= now() then
    raise exception 'This deal is no longer available';
  end if;

  select current_tier into v_tier from public.users where id = p_user_id;
  if not exists (
    select 1 from public.vendors v
    where v.id = v_deal.vendor_id
      and v.kyb_status = 'verified'
      and v.suspended_at is null
      and v_tier = any (v.tier_eligibility)
  ) then
    raise exception 'This deal is not available on your membership';
  end if;

  if (select count(*) from public.deal_claims
      where deal_id = p_deal_id and user_id = p_user_id) >= v_deal.max_per_user then
    raise exception 'You have reached the limit for this deal';
  end if;

  if v_deal.inventory_cap is not null
     and (select count(*) from public.deal_claims where deal_id = p_deal_id) >= v_deal.inventory_cap then
    raise exception 'This deal is sold out';
  end if;

  insert into public.deal_claims (deal_id, user_id, request_id)
  values (p_deal_id, p_user_id, p_request_id)
  returning * into v_claim;

  return v_claim;
end;
$$;

-- ---------------------------------------------------------------------
-- app.redeem_deal_claim: marks a scanned claim redeemed. Pausing a deal
-- stops new claims but existing claims stay honored until expiry.
-- p_local_date is the scanning device's calendar date, used for blackout
-- dates (vendors has no timezone column); it must be within a day of UTC.
-- Returns already_redeemed = true on a repeat scan instead of raising, so a
-- network retry of a successful redeem reads as success to the scanner.
-- ---------------------------------------------------------------------
create or replace function app.redeem_deal_claim(
  p_code text,
  p_vendor_id uuid,
  p_staff_user_id uuid,
  p_local_date date
) returns table (claim_id uuid, redeemed_at timestamptz, already_redeemed boolean)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_claim public.deal_claims;
  v_deal public.deals;
begin
  if abs(p_local_date - (now() at time zone 'utc')::date) > 1 then
    raise exception 'Invalid local date';
  end if;

  select * into v_claim from public.deal_claims where code = p_code for update;
  if not found then
    raise exception 'Invalid code';
  end if;

  select * into v_deal from public.deals where id = v_claim.deal_id;
  -- Same message as a missing code: never confirm another vendor's codes exist.
  if v_deal.vendor_id <> p_vendor_id then
    raise exception 'Invalid code';
  end if;

  if v_claim.status = 'redeemed' then
    return query select v_claim.id, v_claim.redeemed_at, true;
    return;
  end if;

  if v_deal.expires_at <= now() then
    raise exception 'This deal has expired';
  end if;

  if p_local_date = any (v_deal.blackout_dates) then
    raise exception 'This deal is not valid today (blackout date)';
  end if;

  update public.deal_claims
  set status = 'redeemed', redeemed_at = now(), redeemed_by = p_staff_user_id
  where id = v_claim.id
  returning * into v_claim;

  return query select v_claim.id, v_claim.redeemed_at, false;
end;
$$;

-- ---------------------------------------------------------------------
-- app.list_my_deal_claims: the caller's claims with deal + venue details.
-- A definer function because members can't read the vendors table (0025).
-- ---------------------------------------------------------------------
create or replace function app.list_my_deal_claims()
returns table (
  id uuid, code text, status public.deal_claim_status, claimed_at timestamptz,
  redeemed_at timestamptz, headline text, promo_price numeric, original_price numeric,
  expires_at timestamptz, blackout_dates date[], vendor_name text
)
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select c.id, c.code, c.status, c.claimed_at, c.redeemed_at, d.headline, d.promo_price,
         d.original_price, d.expires_at, d.blackout_dates, v.name
  from public.deal_claims c
  join public.deals d on d.id = c.deal_id
  join public.vendors v on v.id = d.vendor_id
  where c.user_id = auth.uid()
  order by c.claimed_at desc;
$$;

revoke all on function app.claim_deal(uuid, uuid, uuid) from public;
revoke all on function app.redeem_deal_claim(text, uuid, uuid, date) from public;
revoke all on function app.list_my_deal_claims() from public;
grant execute on function app.claim_deal(uuid, uuid, uuid) to service_role;
grant execute on function app.redeem_deal_claim(text, uuid, uuid, date) to service_role;
grant execute on function app.list_my_deal_claims() to authenticated;
