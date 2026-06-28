create table public.vendor_staff_invites (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors (id) on delete cascade,
  phone text not null,
  role public.vendor_staff_role not null default 'scan_only',
  token text not null unique,
  invited_by uuid not null references public.users (id) on delete set null,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index vendor_staff_invites_vendor_id_idx on public.vendor_staff_invites (vendor_id);

alter table public.vendor_staff_invites enable row level security;

create policy "vendor_staff_invites_select_own_vendor" on public.vendor_staff_invites
  for select using (public.is_vendor_staff(vendor_id));

-- No client write policy: invite-vendor-staff / accept-vendor-staff-invite
-- (service_role) are the only write path, same model as redemption_tokens.

-- ---------------------------------------------------------------------
-- app.get_public_staff_invite: the only way an unauthenticated invitee
-- reads an invite (they may not have an account yet). Mirrors
-- app.get_public_gift's reasoning — returns only what's needed to render
-- the accept page, never the raw phone or vendor_id, so knowing the
-- token is the only way to get anything useful, same secrecy boundary as
-- the invite link itself.
-- ---------------------------------------------------------------------
create function app.get_public_staff_invite(p_token text)
returns table (
  vendor_name text,
  role public.vendor_staff_role,
  phone_last4 text,
  expires_at timestamptz,
  is_valid boolean
)
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select
    v.name as vendor_name,
    i.role,
    right(i.phone, 4) as phone_last4,
    i.expires_at,
    (i.accepted_at is null and i.revoked_at is null and i.expires_at > now()) as is_valid
  from public.vendor_staff_invites i
  join public.vendors v on v.id = i.vendor_id
  where i.token = p_token;
$$;

revoke all on function app.get_public_staff_invite(text) from public;
grant execute on function app.get_public_staff_invite(text) to anon, authenticated;
