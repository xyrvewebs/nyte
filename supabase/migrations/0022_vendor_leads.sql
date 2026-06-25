create type public.vendor_lead_status as enum ('new', 'contacted', 'qualified', 'rejected', 'onboarded');

create table public.vendor_leads (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  contact_name text,
  contact_email text not null,
  contact_phone text,
  category text,
  city text,
  notes text,
  status public.vendor_lead_status not null default 'new',
  created_at timestamptz not null default now()
);

alter table public.vendor_leads enable row level security;

create policy "vendor_leads_insert_public" on public.vendor_leads
  for insert with check (true);

-- Public "partner with us" form: anyone, including signed-out visitors, can
-- submit a lead. No select/update/delete policy — leads are reviewed and
-- actioned by admins via service_role only.
