insert into storage.buckets (id, name, public) values ('vendor-photos', 'vendor-photos', true)
  on conflict (id) do nothing;

-- Path convention: ${vendor_id}/${filename}. Public bucket means reads
-- need no RLS (served via the public object URL) — this policy only
-- gates writes (insert/update/delete) to the vendor's own owner.
create policy "vendor_photos_owner_write" on storage.objects
  for all using (
    bucket_id = 'vendor-photos'
    and exists (
      select 1 from public.vendors v
      where v.id::text = (storage.foldername(name))[1] and v.owner_id = auth.uid()
    )
  ) with check (
    bucket_id = 'vendor-photos'
    and exists (
      select 1 from public.vendors v
      where v.id::text = (storage.foldername(name))[1] and v.owner_id = auth.uid()
    )
  );
