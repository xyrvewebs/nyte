alter table public.vendors
  add column photo_urls text[] not null default '{}';
