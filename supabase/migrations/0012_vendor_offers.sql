create type public.vendor_offer_type as enum ('pct', 'fixed');

create table public.vendor_offers (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors (id) on delete cascade,
  type public.vendor_offer_type not null,
  value numeric not null check (value > 0),
  tier_target public.tier,
  active_window tstzrange,
  created_at timestamptz not null default now()
);

create index vendor_offers_vendor_id_idx on public.vendor_offers (vendor_id);

alter table public.vendor_offers enable row level security;

create policy "vendor_offers_select_all" on public.vendor_offers
  for select using (true);

-- Public catalog data, same posture as vendors/tier_entitlements: no client
-- write policy — offers are managed by the vendor dashboard's Edge
-- Functions or admin tooling using service_role.
