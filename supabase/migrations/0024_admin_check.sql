-- Thin wrapper around has_role('admin') so policies/functions read clearly
-- and the "what counts as admin" decision lives in exactly one place.
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select public.has_role('admin');
$$;

-- Admin read-all access layered on top of the default-deny posture: these
-- are additional permissive SELECT policies, so they only ever widen access
-- for admins specifically and never weaken the existing per-row policies
-- for everyone else. Writes remain restricted to SECURITY DEFINER
-- functions / service_role on every table below — admins do not get a
-- write bypass through RLS.
create policy "users_select_admin" on public.users for select using (public.is_admin());
create policy "user_roles_select_admin" on public.user_roles for select using (public.is_admin());
create policy "subscriptions_select_admin" on public.subscriptions for select using (public.is_admin());
create policy "vendors_select_admin" on public.vendors for select using (public.is_admin());
create policy "vendor_staff_select_admin" on public.vendor_staff for select using (public.is_admin());
create policy "vendor_offers_select_admin" on public.vendor_offers for select using (public.is_admin());
create policy "vendor_leads_select_admin" on public.vendor_leads for select using (public.is_admin());
create policy "nytecoin_ledger_select_admin" on public.nytecoin_ledger for select using (public.is_admin());
create policy "gifts_select_admin" on public.gifts for select using (public.is_admin());
create policy "contributions_select_admin" on public.contributions for select using (public.is_admin());
create policy "ledger_entries_select_admin" on public.ledger_entries for select using (public.is_admin());
create policy "redemption_tokens_select_admin" on public.redemption_tokens for select using (public.is_admin());
create policy "redemptions_select_admin" on public.redemptions for select using (public.is_admin());
create policy "bookings_select_admin" on public.bookings for select using (public.is_admin());
create policy "concierge_requests_select_admin" on public.concierge_requests for select using (public.is_admin());
create policy "payouts_select_admin" on public.payouts for select using (public.is_admin());
create policy "disputes_select_admin" on public.disputes for select using (public.is_admin());
create policy "gift_waitlist_select_admin" on public.gift_waitlist for select using (public.is_admin());
