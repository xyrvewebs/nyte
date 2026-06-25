create type public.subscription_status as enum (
  'trialing',
  'active',
  'past_due',
  'canceled',
  'incomplete',
  'incomplete_expired',
  'unpaid'
);

create type public.billing_interval as enum ('monthly', 'annual');

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  tier public.tier not null,
  interval public.billing_interval not null,
  status public.subscription_status not null,
  stripe_customer_id text not null,
  stripe_sub_id text unique not null,
  current_period_end timestamptz,
  started_at timestamptz not null default now(),
  canceled_at timestamptz
);

create index subscriptions_user_id_idx on public.subscriptions (user_id);

alter table public.subscriptions enable row level security;

create policy "subscriptions_select_own" on public.subscriptions
  for select using (auth.uid() = user_id);

-- No client write policy: all writes happen via the Stripe webhook Edge
-- Function using the service_role key (bypasses RLS by design).
