create type public.booking_status as enum ('requested', 'confirmed', 'completed', 'canceled', 'no_show');

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  vendor_id uuid not null references public.vendors (id) on delete cascade,
  type text not null,
  scheduled_for timestamptz not null,
  status public.booking_status not null default 'requested',
  partner_ref text,
  nytecoin_earned numeric not null default 0,
  created_at timestamptz not null default now()
);

create index bookings_user_id_idx on public.bookings (user_id);
create index bookings_vendor_id_idx on public.bookings (vendor_id);

alter table public.bookings enable row level security;

create policy "bookings_select_participant" on public.bookings
  for select using (
    user_id = auth.uid()
    or exists (
      select 1 from public.vendor_staff vs
      where vs.vendor_id = bookings.vendor_id and vs.user_id = auth.uid()
    )
  );

-- No client write policy yet: booking creation/status changes, and the
-- resulting nytecoin_earned figure (mirrored into a nytecoin_ledger 'earn'
-- entry keyed on this booking's id), go through a booking Edge Function
-- rather than a bare client insert/update.
