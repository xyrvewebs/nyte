-- Enable Supabase Realtime for the orders table so the order detail
-- page can receive live status updates when a vendor marks an order
-- preparing / ready / fulfilled without the member refreshing.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname  = 'supabase_realtime'
      and schemaname = 'public'
      and tablename  = 'orders'
  ) then
    execute 'alter publication supabase_realtime add table public.orders';
  end if;
end;
$$;
