create type public.kyb_status as enum ('none', 'pending', 'verified', 'rejected');

create table public.vendors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  tier_eligibility public.tier[] not null default array[]::public.tier[],
  location geography (point, 4326),
  hours jsonb,
  kyb_status public.kyb_status not null default 'none',
  payout_method text,
  stripe_connect_account_id text,
  currency text not null default 'USD',
  created_at timestamptz not null default now()
);

alter table public.vendors enable row level security;

create policy "vendors_select_all" on public.vendors
  for select using (true);

-- No self-serve onboarding UI in Phase 0: vendor rows are inserted via
-- admin script / service_role only.
