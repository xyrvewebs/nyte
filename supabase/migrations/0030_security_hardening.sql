-- Fix mutable search_path on functions that were missing the declaration.
create or replace function public.has_role(check_role public.app_role)
returns boolean
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = check_role
  );
$$;

create or replace function public.prevent_update_delete()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  raise exception '% is append-only: % is not allowed', tg_table_name, tg_op;
end;
$$;

-- Lock down internal functions from direct RPC access.
-- has_role / is_admin / is_vendor_staff are used only inside RLS expressions
-- (evaluated by the planner, not the client) — anon users have no session so
-- calling them returns false anyway, but revoking removes the attack surface.
-- handle_new_auth_user is a trigger function; check_rate_limit is
-- service_role-only per 0028.
revoke execute on function public.check_rate_limit(text, integer, interval) from anon, authenticated;
revoke execute on function public.handle_new_auth_user() from anon, authenticated;
revoke execute on function public.has_role(public.app_role) from anon;
revoke execute on function public.is_admin() from anon;
revoke execute on function public.is_vendor_staff(uuid) from anon;

-- spatial_ref_sys (PostGIS system table) is owned by the extension and
-- cannot be altered — its RLS-disabled advisory is a known false positive
-- for PostGIS installs. No action possible here.
