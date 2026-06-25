-- Covering indexes on FK columns that had no index, flagged by the
-- performance advisor. These are secondary FKs (nullable or non-primary
-- child relationships) that were not indexed in the earlier migrations.
create index concierge_requests_agent_id_idx on public.concierge_requests (agent_id);
create index contributions_contributor_id_idx on public.contributions (contributor_id);
create index gifts_venue_lock_idx on public.gifts (venue_lock);
create index redemptions_staff_id_idx on public.redemptions (staff_id);
create index vendor_staff_user_id_idx on public.vendor_staff (user_id);
create index vendors_owner_id_idx on public.vendors (owner_id);
