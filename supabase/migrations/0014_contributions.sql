create type public.contribution_status as enum ('pending', 'succeeded', 'failed', 'refunded');

create table public.contributions (
  id uuid primary key default gen_random_uuid(),
  gift_id uuid not null references public.gifts (id) on delete cascade,
  contributor_id uuid references public.users (id) on delete set null,
  fiat_amount numeric not null check (fiat_amount > 0),
  source_currency text not null default 'USD',
  source_method text,
  processor_ref text not null unique,
  note text,
  status public.contribution_status not null default 'pending',
  created_at timestamptz not null default now()
);

create index contributions_gift_id_idx on public.contributions (gift_id);

alter table public.contributions enable row level security;

create policy "contributions_select_participant" on public.contributions
  for select using (
    contributor_id = auth.uid()
    or exists (
      select 1 from public.gifts g
      where g.id = contributions.gift_id and g.organizer_id = auth.uid()
    )
  );

-- Money movement into escrow: no client write policy. A contribution row is
-- only inserted/updated by the payment Edge Function + webhook, keyed on
-- processor_ref (the Stripe payment/charge id) so retried webhook
-- deliveries upsert/no-op instead of double-counting a contribution.

-- Now that contributions exists, extend gift visibility to contributors.
drop policy "gifts_select_participant" on public.gifts;

create policy "gifts_select_participant" on public.gifts
  for select using (
    organizer_id = auth.uid()
    or recipient_id = auth.uid()
    or exists (
      select 1 from public.contributions c
      where c.gift_id = gifts.id and c.contributor_id = auth.uid()
    )
  );
