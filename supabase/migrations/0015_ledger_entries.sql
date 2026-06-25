create type public.ledger_entry_type as enum (
  'contribution',
  'redemption',
  'refund',
  'adjustment',
  'settlement'
);

create table public.ledger_entries (
  id uuid primary key default gen_random_uuid(),
  gift_id uuid not null references public.gifts (id) on delete cascade,
  type public.ledger_entry_type not null,
  amount numeric not null,
  currency text not null default 'USD',
  balance_after numeric not null,
  ref text not null,
  created_at timestamptz not null default now(),
  unique (gift_id, ref)
);

create index ledger_entries_gift_id_idx on public.ledger_entries (gift_id);

alter table public.ledger_entries enable row level security;

create policy "ledger_entries_select_participant" on public.ledger_entries
  for select using (
    exists (
      select 1 from public.gifts g
      where g.id = ledger_entries.gift_id
        and (
          g.organizer_id = auth.uid()
          or g.recipient_id = auth.uid()
          or exists (
            select 1 from public.contributions c
            where c.gift_id = g.id and c.contributor_id = auth.uid()
          )
        )
    )
  );

-- Append-only escrow ledger: no client write policy. Every row is inserted
-- by a SECURITY DEFINER function or service_role Edge Function; `ref` keys
-- the originating event (contribution id, redemption id, refund id) so
-- retries upsert/no-op via the (gift_id, ref) unique constraint instead of
-- double-applying. gifts.balance is a cached projection — the sum of this
-- ledger is the source of truth.
