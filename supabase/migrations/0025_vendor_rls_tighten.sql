-- Replaces the Phase 0 "anyone can read every vendor row" posture. The
-- vendors row includes internal fields (kyb_status, payout_method,
-- stripe_account_id, owner_id) that should never have been world-readable;
-- vendor_offers, redemptions, and payouts follow the vendor for the same
-- reason. A public-safe catalog (for members browsing vendors/offers) is a
-- separate, deliberately-designed view/RPC to add later — not a side
-- effect of this migration.
create or replace function public.is_vendor_staff(check_vendor_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.vendors v
    where v.id = check_vendor_id and v.owner_id = auth.uid()
  ) or exists (
    select 1 from public.vendor_staff vs
    where vs.vendor_id = check_vendor_id and vs.user_id = auth.uid()
  );
$$;

drop policy "vendors_select_all" on public.vendors;
create policy "vendors_select_own" on public.vendors
  for select using (public.is_vendor_staff(id));

drop policy "vendor_offers_select_all" on public.vendor_offers;
create policy "vendor_offers_select_own_vendor" on public.vendor_offers
  for select using (public.is_vendor_staff(vendor_id));

drop policy "vendor_staff_select_own_vendor" on public.vendor_staff;
create policy "vendor_staff_select_own_vendor" on public.vendor_staff
  for select using (public.is_vendor_staff(vendor_id));

drop policy "redemptions_select_participant" on public.redemptions;
create policy "redemptions_select_participant" on public.redemptions
  for select using (
    exists (
      select 1 from public.gifts g
      where g.id = redemptions.gift_id
        and (g.organizer_id = auth.uid() or g.recipient_id = auth.uid())
    )
    or public.is_vendor_staff(vendor_id)
  );

drop policy "payouts_select_own_vendor" on public.payouts;
create policy "payouts_select_own_vendor" on public.payouts
  for select using (public.is_vendor_staff(vendor_id));
