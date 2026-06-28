-- Migration 0026 revoked INSERT/UPDATE/DELETE grants from authenticated/anon
-- on the obvious money tables (subscriptions, nytecoin_ledger, contributions,
-- ledger_entries, redemptions, payouts) as defense in depth on top of RLS.
-- That pass missed every other table that also has no client write policy
-- for these commands — RLS already blocks them (no policy = deny by
-- default), so this isn't closing a live hole, but it brings every table
-- up to the same two-layer posture rather than relying on RLS alone.
revoke insert, update, delete on public.gifts from authenticated, anon;
revoke insert, update, delete on public.vendor_offers from authenticated, anon;
revoke insert, update, delete on public.vendor_staff from authenticated, anon;
revoke insert, update, delete on public.vendor_staff_invites from authenticated, anon;
revoke insert, update, delete on public.redemption_tokens from authenticated, anon;
revoke insert, update, delete on public.tier_entitlements from authenticated, anon;
revoke insert, update, delete on public.user_roles from authenticated, anon;
revoke insert, update, delete on public.bookings from authenticated, anon;
revoke insert, update, delete on public.vendors from authenticated, anon;

-- gift_waitlist / vendor_leads keep their public INSERT grant (matches
-- the existing public-submission policy) but never had an UPDATE/DELETE
-- policy.
revoke update, delete on public.gift_waitlist from authenticated, anon;
revoke update, delete on public.vendor_leads from authenticated, anon;

-- concierge_requests / disputes keep their INSERT grant (matches the
-- existing self-insert policy) but never had an UPDATE/DELETE policy.
revoke update, delete on public.concierge_requests from authenticated, anon;
revoke update, delete on public.disputes from authenticated, anon;
