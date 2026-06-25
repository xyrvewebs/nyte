-- PostGIS was installed into the public schema in 0001_extensions.sql,
-- which caused an unfixable RLS advisory (spatial_ref_sys in public with
-- no RLS) and an extension_in_public warning. Moving it to the extensions
-- schema (already in the default search_path) resolves both.
--
-- The DO block makes this idempotent: if PostGIS is already in extensions
-- (i.e. this migration is re-run), it is a no-op.
do $$
begin
  if exists (
    select 1 from pg_extension e
    join pg_namespace n on n.oid = e.extnamespace
    where e.extname = 'postgis' and n.nspname = 'public'
  ) then
    alter table public.vendors drop column if exists location;
    drop extension if exists postgis cascade;
    create extension postgis schema extensions;
  end if;
end;
$$;

-- Re-add vendors.location if it was dropped above (or add it idempotently
-- on a fresh database where this migration runs in order for the first time).
alter table public.vendors add column if not exists location geography(point, 4326);
