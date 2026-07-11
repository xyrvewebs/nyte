-- Allows authenticated members to update only their own display_name
-- and city. All other columns on users (current_tier, kyc_status, etc.)
-- remain unwritable from the client — 0051 revokes UPDATE entirely.
create or replace function app.update_profile(
  p_display_name text,
  p_city         text
)
returns void
language sql
security definer
set search_path = public, pg_temp
as $$
  update public.users
  set display_name = p_display_name,
      city         = p_city
  where id = auth.uid();
$$;

revoke all on function app.update_profile(text, text) from public;
grant execute on function app.update_profile(text, text) to authenticated;
