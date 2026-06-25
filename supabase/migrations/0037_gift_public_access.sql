-- ---------------------------------------------------------------------
-- app.get_public_gift: the only way an anonymous guest (or any client)
-- reads a gift. gifts only has gifts_select_participant (organizer/
-- recipient/contributor, auth.uid()-gated) — a blanket public SELECT
-- policy would make every gift enumerable, not just ones whose link you
-- hold. This function returns only the public-safe columns for exactly
-- one gift id; knowing the UUID is the only way to get anything useful
-- out of it, the same secrecy boundary as the share link itself.
-- recipient_contact and organizer_id are deliberately never returned.
-- ---------------------------------------------------------------------
create or replace function app.get_public_gift(p_gift_id uuid)
returns table (
  id uuid,
  recipient_name text,
  occasion text,
  tier public.tier,
  target_amount numeric,
  balance numeric,
  balance_currency text,
  status public.gift_status,
  deadline timestamptz,
  message text,
  created_at timestamptz,
  venue_name text
)
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select
    g.id,
    g.recipient_name,
    g.occasion,
    g.tier,
    g.target_amount,
    g.balance,
    g.balance_currency,
    g.status,
    g.deadline,
    g.message,
    g.created_at,
    v.name as venue_name
  from public.gifts g
  left join public.vendors v on v.id = g.venue_lock
  where g.id = p_gift_id;
$$;

revoke all on function app.get_public_gift(uuid) from public;
grant execute on function app.get_public_gift(uuid) to anon, authenticated;
