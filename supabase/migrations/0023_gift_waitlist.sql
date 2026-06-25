create table public.gift_waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  phone text,
  referrer text,
  created_at timestamptz not null default now()
);

alter table public.gift_waitlist enable row level security;

create policy "gift_waitlist_insert_public" on public.gift_waitlist
  for insert with check (true);

-- Public waitlist signup for the gifting feature (not yet built). No
-- select/update/delete policy — reviewed by admins via service_role only.
