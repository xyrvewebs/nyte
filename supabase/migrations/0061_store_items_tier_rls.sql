-- Tighten store_items read gate to also enforce tier eligibility,
-- matching the posture of list_public_vendors / get_public_vendor.
-- Without this check any authenticated member can query store_items
-- for a vendor their tier cannot access (the checkout Edge Function
-- already re-validates, but defense-in-depth is worth the added policy).
drop policy if exists "store_items_select" on public.store_items;

create policy "store_items_select" on public.store_items
  for select using (
    -- Vendor staff and admins always see their own items regardless of tier.
    public.is_vendor_staff(vendor_id)
    or public.is_admin()
    or (
      -- Members can only see active items from verified, non-suspended
      -- vendors that their current membership tier can access.
      active
      and exists (
        select 1 from public.vendors v
        where v.id = store_items.vendor_id
          and v.kyb_status = 'verified'
          and v.suspended_at is null
          and (
            select u.current_tier
            from public.users u
            where u.id = auth.uid()
          ) = any (v.tier_eligibility)
      )
    )
  );
