create type public.concierge_request_status as enum (
  'submitted',
  'in_progress',
  'fulfilled',
  'declined',
  'canceled'
);

create table public.concierge_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  tier public.tier not null,
  category text not null,
  details text,
  agent_id uuid references public.users (id) on delete set null,
  status public.concierge_request_status not null default 'submitted',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index concierge_requests_user_id_idx on public.concierge_requests (user_id);

alter table public.concierge_requests enable row level security;

create policy "concierge_requests_select_own" on public.concierge_requests
  for select using (user_id = auth.uid() or agent_id = auth.uid());

create policy "concierge_requests_insert_own" on public.concierge_requests
  for insert with check (user_id = auth.uid());

-- Not a money table: a member may open their own request directly. Agent
-- assignment and status transitions are concierge/admin-only via
-- service_role — no client update/delete policy.
