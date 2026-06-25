create type public.app_role as enum (
  'member',
  'organizer',
  'contributor',
  'recipient',
  'vendor',
  'vendor_staff',
  'concierge',
  'admin'
);

create table public.user_roles (
  user_id uuid not null references public.users (id) on delete cascade,
  role public.app_role not null,
  granted_at timestamptz not null default now(),
  primary key (user_id, role)
);

alter table public.user_roles enable row level security;

create policy "user_roles_select_own" on public.user_roles
  for select using (auth.uid() = user_id);

-- No client insert/update/delete policy: role grants are server-only
-- (service_role key via Edge Function / admin script), never client-writable.

create or replace function public.has_role(check_role public.app_role)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = check_role
  );
$$;
