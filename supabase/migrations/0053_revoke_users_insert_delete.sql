-- Completes 0051/0052: users has no INSERT or DELETE policy either (rows
-- are created only by the handle_new_auth_user trigger, security definer,
-- unaffected by this revoke), so these grants were equally stale.
revoke insert, delete on public.users from authenticated, anon;
