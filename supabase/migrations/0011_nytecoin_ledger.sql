create type public.nytecoin_entry_type as enum ('earn', 'redeem', 'adjust');

create table public.nytecoin_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  type public.nytecoin_entry_type not null,
  amount numeric not null,
  multiplier numeric,
  source_ref text not null,
  balance_after numeric not null,
  created_at timestamptz not null default now(),
  unique (source_ref)
);

create index nytecoin_ledger_user_id_idx on public.nytecoin_ledger (user_id);

alter table public.nytecoin_ledger enable row level security;

create policy "nytecoin_ledger_select_own" on public.nytecoin_ledger
  for select using (auth.uid() = user_id);

-- Append-only ledger: no client write policy. Every entry is inserted by a
-- SECURITY DEFINER function or service_role Edge Function, keyed on
-- source_ref (e.g. a booking id, redemption id, or admin adjustment id) so
-- retries upsert/no-op on conflict instead of double-applying. Balances are
-- derived by summing this ledger; balance_after is a cached checkpoint.
