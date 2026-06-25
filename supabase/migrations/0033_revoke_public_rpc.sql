-- Migration 0030 revoked execute from the anon and authenticated roles
-- directly, but those roles inherit grants from the public role. Revoking
-- from public itself is what actually blocks them.
--
-- handle_new_auth_user: trigger function only — no user or role needs to
-- call it directly; the trigger mechanism runs it as the table owner.
--
-- has_role / is_admin / is_vendor_staff: used in RLS USING expressions.
-- Authenticated sessions need EXECUTE so Postgres can evaluate the policy
-- on their behalf; we revoke from public then re-grant to authenticated
-- only. Anon sessions lose access entirely (correct — they have no uid or
-- role rows). The authenticated_security_definer_function_executable
-- advisory will remain for these three: that is acceptable because each
-- function only inspects the calling user's own state (via auth.uid()),
-- so a member calling them via RPC learns nothing about other users.
revoke all on function public.handle_new_auth_user() from public;

revoke all on function public.has_role(public.app_role) from public;
grant execute on function public.has_role(public.app_role) to authenticated;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

revoke all on function public.is_vendor_staff(uuid) from public;
grant execute on function public.is_vendor_staff(uuid) to authenticated;
