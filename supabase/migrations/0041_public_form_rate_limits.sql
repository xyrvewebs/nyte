-- gift_waitlist and vendor_leads both allow unauthenticated, unrate-limited
-- inserts (WITH CHECK (true)) — unlike every money-adjacent path in this
-- project, neither used check_rate_limit. Worst case here is spam rows
-- rather than money/security exposure, but there's no reason to leave a
-- raw public REST endpoint with zero velocity cap.
create or replace function public.enforce_gift_waitlist_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.check_rate_limit('gift_waitlist:insert', 30, interval '1 minute') then
    raise exception 'Too many signups right now, try again shortly';
  end if;
  return new;
end;
$$;

create trigger gift_waitlist_rate_limit
  before insert on public.gift_waitlist
  for each row
  execute function public.enforce_gift_waitlist_rate_limit();

create or replace function public.enforce_vendor_leads_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.check_rate_limit('vendor_leads:insert', 30, interval '1 minute') then
    raise exception 'Too many submissions right now, try again shortly';
  end if;
  return new;
end;
$$;

create trigger vendor_leads_rate_limit
  before insert on public.vendor_leads
  for each row
  execute function public.enforce_vendor_leads_rate_limit();

revoke all on function public.enforce_gift_waitlist_rate_limit() from public, anon, authenticated;
revoke all on function public.enforce_vendor_leads_rate_limit() from public, anon, authenticated;
