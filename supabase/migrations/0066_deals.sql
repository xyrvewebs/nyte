-- Vendor deals (vendor launch checklist: pricing, campaign limits, copy, fine
-- print). NYTE takes no payment for a deal — the member claims it here and
-- pays the venue directly. Prices are display-only; inventory_cap and
-- max_per_user are enforced at claim time (claims table, next migration).
create table public.deals (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors (id) on delete cascade,
  headline text not null check (char_length(headline) between 1 and 80),
  whats_included text[] not null default '{}' check (cardinality(whats_included) <= 10),
  original_price numeric(10, 2) not null check (original_price > 0),
  promo_price numeric(10, 2) not null check (promo_price >= 0),
  inventory_cap integer check (inventory_cap > 0), -- null = unlimited
  max_per_user integer not null default 1 check (max_per_user between 1 and 10),
  expires_at timestamptz not null,
  blackout_dates date[] not null default '{}' check (cardinality(blackout_dates) <= 100),
  min_age smallint check (min_age between 1 and 99),
  booking_requirements text check (char_length(booking_requirements) <= 500),
  location_restrictions text check (char_length(location_restrictions) <= 500),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check (promo_price < original_price)
);

create index deals_vendor_id_idx on public.deals (vendor_id);

alter table public.deals enable row level security;

-- Same read gate as store_items (0061): staff/admin see all of their own;
-- members see only live deals from verified, non-suspended vendors their
-- tier can access.
create policy "deals_select" on public.deals
  for select using (
    public.is_vendor_staff(vendor_id)
    or public.is_admin()
    or (
      active
      and expires_at > now()
      and exists (
        select 1 from public.vendors v
        where v.id = deals.vendor_id
          and v.kyb_status = 'verified'
          and v.suspended_at is null
          and (select u.current_tier from public.users u where u.id = auth.uid()) = any (v.tier_eligibility)
      )
    )
  );

-- Writes only via the create-deal / update-deal Edge Functions (service_role).
revoke insert, update, delete on public.deals from authenticated, anon;
