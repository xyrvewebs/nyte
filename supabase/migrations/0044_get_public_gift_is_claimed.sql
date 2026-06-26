-- Add is_claimed so the public /g/[id] page can show the claim panel
-- without ever exposing the raw recipient_id (which it never did before
-- either — this just makes "has anyone claimed it" checkable too).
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
  venue_name text,
  is_claimed boolean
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
    v.name as venue_name,
    g.recipient_id is not null as is_claimed
  from public.gifts g
  left join public.vendors v on v.id = g.venue_lock
  where g.id = p_gift_id;
$$;

revoke all on function app.get_public_gift(uuid) from public;
grant execute on function app.get_public_gift(uuid) to anon, authenticated;
