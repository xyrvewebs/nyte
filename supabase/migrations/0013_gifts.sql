create type public.gift_status as enum (
  'draft',
  'funding',
  'funded',
  'locked',
  'redeemed',
  'expired',
  'canceled',
  'refunded'
);

create table public.gifts (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid not null references public.users (id) on delete cascade,
  recipient_id uuid references public.users (id) on delete set null,
  recipient_contact text,
  occasion text,
  tier public.tier,
  target_amount numeric not null check (target_amount > 0),
  balance numeric not null default 0,
  balance_currency text not null default 'USD',
  status public.gift_status not null default 'draft',
  venue_lock uuid references public.vendors (id) on delete set null,
  deadline timestamptz,
  message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index gifts_organizer_id_idx on public.gifts (organizer_id);
create index gifts_recipient_id_idx on public.gifts (recipient_id);

alter table public.gifts enable row level security;

-- Contributor visibility is added in 0014_contributions.sql once that table
-- exists; this initial policy covers the organizer and (if known) recipient.
create policy "gifts_select_participant" on public.gifts
  for select using (
    organizer_id = auth.uid()
    or recipient_id = auth.uid()
  );

-- balance/status are money-adjacent state derived from ledger_entries — no
-- client write policy. Creation and every status/balance transition happens
-- via SECURITY DEFINER functions or service_role Edge Functions, mirroring
-- subscriptions' webhook-only write model.
