create type public.redemption_status as enum ('approved', 'declined', 'reversed');

create table public.redemptions (
  id uuid primary key default gen_random_uuid(),
  gift_id uuid not null references public.gifts (id) on delete cascade,
  vendor_id uuid not null references public.vendors (id) on delete cascade,
  staff_id uuid references public.vendor_staff (id) on delete set null,
  bill_amount numeric not null check (bill_amount >= 0),
  discount_applied numeric not null default 0,
  drawdown_amount numeric not null check (drawdown_amount >= 0),
  idempotency_key text not null unique,
  status public.redemption_status not null default 'approved',
  created_at timestamptz not null default now()
);

create index redemptions_gift_id_idx on public.redemptions (gift_id);
create index redemptions_vendor_id_idx on public.redemptions (vendor_id);

alter table public.redemptions enable row level security;

create policy "redemptions_select_participant" on public.redemptions
  for select using (
    exists (
      select 1 from public.gifts g
      where g.id = redemptions.gift_id
        and (g.organizer_id = auth.uid() or g.recipient_id = auth.uid())
    )
    or exists (
      select 1 from public.vendor_staff vs
      where vs.vendor_id = redemptions.vendor_id and vs.user_id = auth.uid()
    )
  );

-- Append-only and idempotent on idempotency_key (the vendor-scan request
-- id): a retried scan upserts/no-ops instead of drawing down the escrow
-- twice. No client write policy — only the redeem Edge Function
-- (service_role) writes here, and it is what subsequently appends the
-- matching ledger_entries row and settles the vendor.
