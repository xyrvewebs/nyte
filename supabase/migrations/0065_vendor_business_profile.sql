-- Business identity fields from the vendor launch checklist. Written only via
-- the create-vendor / update-vendor Edge Functions (service_role); reads follow
-- the existing vendors_select policy (owner + admin).
alter table public.vendors
  add column legal_name text check (char_length(legal_name) <= 200),
  add column website_url text check (website_url ~* '^https?://' and char_length(website_url) <= 500),
  add column support_phone text check (char_length(support_phone) <= 30),
  add column addresses text[] not null default '{}' check (cardinality(addresses) <= 20),
  add column bio text check (char_length(bio) <= 500);
