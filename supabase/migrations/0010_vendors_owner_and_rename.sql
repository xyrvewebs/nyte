alter table public.vendors
  add column owner_id uuid references public.users (id) on delete set null,
  rename column stripe_connect_account_id to stripe_account_id;
