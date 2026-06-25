create type public.dispute_status as enum ('open', 'investigating', 'resolved', 'rejected');

create table public.disputes (
  id uuid primary key default gen_random_uuid(),
  redemption_id uuid references public.redemptions (id) on delete set null,
  raised_by uuid not null references public.users (id) on delete cascade,
  reason text not null,
  status public.dispute_status not null default 'open',
  resolution_note text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index disputes_redemption_id_idx on public.disputes (redemption_id);
create index disputes_raised_by_idx on public.disputes (raised_by);

alter table public.disputes enable row level security;

create policy "disputes_select_own" on public.disputes
  for select using (raised_by = auth.uid());

create policy "disputes_insert_own" on public.disputes
  for insert with check (raised_by = auth.uid());

-- Not a money table itself (it references a redemption, it doesn't move
-- funds): a member or vendor can open their own dispute directly. Status
-- and resolution are admin-only via service_role — no client update/delete
-- policy.
