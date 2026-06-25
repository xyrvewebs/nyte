-- Belt-and-suspenders on top of the 0026 REVOKE: a trigger fires for every
-- role, including service_role, since service_role bypasses RLS but not
-- triggers. This is what actually makes ledger_entries and redemptions
-- append-only rather than merely "no client policy for now."
create or replace function public.prevent_update_delete()
returns trigger
language plpgsql
as $$
begin
  raise exception '% is append-only: % is not allowed', tg_table_name, tg_op;
end;
$$;

create trigger ledger_entries_append_only
  before update or delete on public.ledger_entries
  for each row execute function public.prevent_update_delete();

create trigger redemptions_append_only
  before update or delete on public.redemptions
  for each row execute function public.prevent_update_delete();
