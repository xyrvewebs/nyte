-- Extends the public vendor-browse RPCs with the two columns the new
-- /account/shop feed's curated carousels need to derive "New on NYTE"
-- and "{tier} exclusives" from data already being fetched for the
-- vertical feed, instead of issuing extra queries. search_public_vendors
-- gets the identical shape so search results render through the same
-- store-card component as everything else.
create or replace function app.list_public_vendors(p_category text)
returns table (
  id uuid, name text, category text, hours jsonb, photo_urls text[],
  tier_eligibility public.tier[], created_at timestamptz
)
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select v.id, v.name, v.category, v.hours, v.photo_urls, v.tier_eligibility, v.created_at
  from public.vendors v
  where v.category = p_category
    and v.kyb_status = 'verified'
    and v.suspended_at is null
    and (select u.current_tier from public.users u where u.id = auth.uid()) = any (v.tier_eligibility);
$$;

create or replace function app.get_public_vendor(p_vendor_id uuid)
returns table (
  id uuid, name text, category text, hours jsonb, photo_urls text[],
  tier_eligibility public.tier[], created_at timestamptz
)
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select v.id, v.name, v.category, v.hours, v.photo_urls, v.tier_eligibility, v.created_at
  from public.vendors v
  where v.id = p_vendor_id
    and v.kyb_status = 'verified'
    and v.suspended_at is null
    and (select u.current_tier from public.users u where u.id = auth.uid()) = any (v.tier_eligibility);
$$;

-- Real text search backing the shop feed's search field — same
-- tier/verified/suspended safety as list_public_vendors, with a name
-- match added. p_query is bound as an ordinary parameter (not
-- concatenated into the SQL text), so this carries no injection risk.
create or replace function app.search_public_vendors(p_query text)
returns table (
  id uuid, name text, category text, hours jsonb, photo_urls text[],
  tier_eligibility public.tier[], created_at timestamptz
)
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select v.id, v.name, v.category, v.hours, v.photo_urls, v.tier_eligibility, v.created_at
  from public.vendors v
  where v.kyb_status = 'verified'
    and v.suspended_at is null
    and (select u.current_tier from public.users u where u.id = auth.uid()) = any (v.tier_eligibility)
    and v.name ilike '%' || p_query || '%'
  order by v.name
  limit 30;
$$;
revoke all on function app.list_public_vendors(text) from public;
revoke all on function app.get_public_vendor(uuid) from public;
revoke all on function app.search_public_vendors(text) from public;
grant execute on function app.list_public_vendors(text) to authenticated;
grant execute on function app.get_public_vendor(uuid) to authenticated;
grant execute on function app.search_public_vendors(text) to authenticated;

-- "Recently viewed" backing for the shop feed — not money, self-owned,
-- mutable: same posture as cart_items (0056). Written directly by the
-- store detail page itself (upsert bumps viewed_at instead of growing
-- unbounded duplicate rows per re-visit).
create table public.recently_viewed (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  vendor_id uuid not null references public.vendors (id) on delete cascade,
  viewed_at timestamptz not null default now(),
  unique (user_id, vendor_id)
);
create index recently_viewed_user_id_idx on public.recently_viewed (user_id);
alter table public.recently_viewed enable row level security;
create policy "recently_viewed_all_own" on public.recently_viewed
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke insert, update, delete on public.recently_viewed from anon;
