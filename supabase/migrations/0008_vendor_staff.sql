create type public.vendor_staff_role as enum ('scan_only');

create table public.vendor_staff (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  role public.vendor_staff_role not null default 'scan_only',
  created_at timestamptz not null default now(),
  unique (vendor_id, user_id)
);

alter table public.vendor_staff enable row level security;

create policy "vendor_staff_select_own_vendor" on public.vendor_staff
  for select using (
    user_id = auth.uid()
    or exists (
      select 1 from public.vendor_staff vs
      where vs.vendor_id = vendor_staff.vendor_id and vs.user_id = auth.uid()
    )
  );

-- Shape only: no scanning/redemption functionality is built in Phase 0.
