-- Generic velocity-cap bookkeeping table. Not domain-specific on purpose:
-- any SECURITY DEFINER function can claim a bucket (e.g. 'redeem:vendor:<id>',
-- 'accrue:user:<id>') and cap how many events that bucket allows in a
-- rolling window.
create table public.rate_limit_events (
  id bigint generated always as identity primary key,
  bucket_key text not null,
  created_at timestamptz not null default now()
);

create index rate_limit_events_bucket_created_idx
  on public.rate_limit_events (bucket_key, created_at desc);

alter table public.rate_limit_events enable row level security;
-- No policies at all: this table is pure internal bookkeeping for
-- check_rate_limit() below, never read or written by clients directly.

revoke all on public.rate_limit_events from authenticated, anon;

create or replace function public.check_rate_limit(
  p_bucket_key text,
  p_max_events integer,
  p_window interval
) returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_count integer;
begin
  -- Incidental cleanup of this bucket's own stale rows; not a full table
  -- sweep, so it stays cheap on the index above.
  delete from public.rate_limit_events
  where bucket_key = p_bucket_key and created_at < now() - p_window;

  select count(*) into v_count
  from public.rate_limit_events
  where bucket_key = p_bucket_key and created_at >= now() - p_window;

  if v_count >= p_max_events then
    return false;
  end if;

  insert into public.rate_limit_events (bucket_key) values (p_bucket_key);
  return true;
end;
$$;

revoke all on function public.check_rate_limit(text, integer, interval) from public;
grant execute on function public.check_rate_limit(text, integer, interval) to service_role;
