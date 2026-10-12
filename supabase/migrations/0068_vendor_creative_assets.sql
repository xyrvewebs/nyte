-- Creative assets from the vendor launch checklist: a transparent PNG logo,
-- a 16:9 hero (photo_urls[1]) and up to 4 gallery photos (photo_urls[2..5]).
-- Pixel dimensions / transparency are checked in the uploader; the bucket
-- enforces type and size for anything that bypasses it.
alter table public.vendors add column logo_url text;

-- not valid: applies to new writes only, so any pre-existing row with more
-- photos isn't rejected by this migration.
alter table public.vendors
  add constraint vendors_photo_urls_max check (cardinality(photo_urls) <= 5) not valid;

update storage.buckets
set allowed_mime_types = array['image/png', 'image/jpeg'],
    file_size_limit = 10485760 -- 10 MB
where id = 'vendor-photos';

-- get_public_vendor gains logo_url. Changing a function's result columns
-- needs drop + create (create or replace can't).
drop function app.get_public_vendor(uuid);
create function app.get_public_vendor(p_vendor_id uuid)
returns table (
  id uuid, name text, category text, hours jsonb, photo_urls text[],
  tier_eligibility public.tier[], created_at timestamptz, logo_url text
)
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select v.id, v.name, v.category, v.hours, v.photo_urls, v.tier_eligibility, v.created_at, v.logo_url
  from public.vendors v
  where v.id = p_vendor_id
    and v.kyb_status = 'verified'
    and v.suspended_at is null
    and (select u.current_tier from public.users u where u.id = auth.uid()) = any (v.tier_eligibility);
$$;
revoke all on function app.get_public_vendor(uuid) from public;
grant execute on function app.get_public_vendor(uuid) to authenticated;
