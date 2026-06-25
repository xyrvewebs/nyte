create type public.kyc_status as enum ('none', 'pending', 'verified', 'rejected');
create type public.tier as enum ('silver', 'gold', 'platinum', 'diamond');

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  phone text unique,
  email text unique,
  display_name text,
  kyc_status public.kyc_status not null default 'none',
  current_tier public.tier,
  city text not null default 'NYTE NY',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.users enable row level security;

create policy "users_select_own" on public.users
  for select using (auth.uid() = id);

create policy "users_update_own" on public.users
  for update using (auth.uid() = id);

-- No insert policy: rows are created only by the handle_new_auth_user trigger
-- (security definer), which bypasses RLS. See 0004_handle_new_auth_user.sql.
