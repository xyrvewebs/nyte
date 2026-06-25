create type public.payout_status as enum ('pending', 'in_transit', 'paid', 'failed', 'canceled');

create table public.payouts (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors (id) on delete cascade,
  amount numeric not null check (amount > 0),
  currency text not null default 'USD',
  method text,
  batch_id text,
  processor_ref text unique,
  status public.payout_status not null default 'pending',
  created_at timestamptz not null default now()
);

create index payouts_vendor_id_idx on public.payouts (vendor_id);

alter table public.payouts enable row level security;

create policy "payouts_select_own_vendor" on public.payouts
  for select using (
    exists (
      select 1 from public.vendor_staff vs
      where vs.vendor_id = payouts.vendor_id and vs.user_id = auth.uid()
    )
  );

-- Money movement out to vendors: no client write policy. Rows are created
-- and updated only by the payout batch job / service_role, keyed on
-- processor_ref (the Stripe transfer/payout id) for idempotent retries.
