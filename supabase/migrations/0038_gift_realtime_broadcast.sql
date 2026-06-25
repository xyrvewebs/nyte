-- ---------------------------------------------------------------------
-- Public live progress for /g/[id] without exposing the gifts table to
-- postgres_changes (which would need the same enumeration-risky public
-- SELECT policy app.get_public_gift was built to avoid). private=false
-- makes this a public broadcast topic: anyone holding the gift id (i.e.
-- the share link) can subscribe with just the anon key, no RLS involved.
-- ---------------------------------------------------------------------
create or replace function app.broadcast_gift_progress()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform realtime.send(
    jsonb_build_object(
      'balance', new.balance,
      'target_amount', new.target_amount,
      'status', new.status
    ),
    'progress',
    'gift:' || new.id::text,
    false
  );
  return new;
end;
$$;

create trigger gifts_broadcast_progress
  after update of balance, status on public.gifts
  for each row
  execute function app.broadcast_gift_progress();
