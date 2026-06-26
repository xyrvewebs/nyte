-- Split into its own migration: a just-added enum value can't be
-- referenced in the same transaction it was added in, on some Postgres
-- versions. The functions/columns that use these values land in 0043.
alter type public.gift_status add value 'active';
alter type public.gift_status add value 'declined';
