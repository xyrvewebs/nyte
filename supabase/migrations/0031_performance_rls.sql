-- Two performance fixes applied together:
--
-- 1. auth_rls_initplan: replace bare auth.uid() with (select auth.uid()) in
--    every USING / WITH CHECK expression so Postgres evaluates the session
--    context once per statement rather than once per row.
--
-- 2. multiple_permissive_policies: merge each table's separate "_select_own"
--    (or "_select_participant") and "_select_admin" policies into a single
--    policy. Postgres ORs all permissive policies anyway, but having two
--    forces two plan nodes per query; one merged policy removes that overhead.

-- users
drop policy "users_select_own" on public.users;
drop policy "users_select_admin" on public.users;
drop policy "users_update_own" on public.users;

create policy "users_select" on public.users
  for select using (
    (select auth.uid()) = id or (select public.is_admin())
  );

create policy "users_update_own" on public.users
  for update using ((select auth.uid()) = id);

-- user_roles
drop policy "user_roles_select_own" on public.user_roles;
drop policy "user_roles_select_admin" on public.user_roles;

create policy "user_roles_select" on public.user_roles
  for select using (
    (select auth.uid()) = user_id or (select public.is_admin())
  );

-- subscriptions
drop policy "subscriptions_select_own" on public.subscriptions;
drop policy "subscriptions_select_admin" on public.subscriptions;

create policy "subscriptions_select" on public.subscriptions
  for select using (
    (select auth.uid()) = user_id or (select public.is_admin())
  );

-- nytecoin_ledger
drop policy "nytecoin_ledger_select_own" on public.nytecoin_ledger;
drop policy "nytecoin_ledger_select_admin" on public.nytecoin_ledger;

create policy "nytecoin_ledger_select" on public.nytecoin_ledger
  for select using (
    (select auth.uid()) = user_id or (select public.is_admin())
  );

-- gifts
drop policy "gifts_select_participant" on public.gifts;
drop policy "gifts_select_admin" on public.gifts;

create policy "gifts_select" on public.gifts
  for select using (
    organizer_id = (select auth.uid())
    or recipient_id = (select auth.uid())
    or exists (
      select 1 from public.contributions c
      where c.gift_id = gifts.id and c.contributor_id = (select auth.uid())
    )
    or (select public.is_admin())
  );

-- contributions
drop policy "contributions_select_participant" on public.contributions;
drop policy "contributions_select_admin" on public.contributions;

create policy "contributions_select" on public.contributions
  for select using (
    contributor_id = (select auth.uid())
    or exists (
      select 1 from public.gifts g
      where g.id = contributions.gift_id and g.organizer_id = (select auth.uid())
    )
    or (select public.is_admin())
  );

-- ledger_entries
drop policy "ledger_entries_select_participant" on public.ledger_entries;
drop policy "ledger_entries_select_admin" on public.ledger_entries;

create policy "ledger_entries_select" on public.ledger_entries
  for select using (
    exists (
      select 1 from public.gifts g
      where g.id = ledger_entries.gift_id
        and (
          g.organizer_id = (select auth.uid())
          or g.recipient_id = (select auth.uid())
          or exists (
            select 1 from public.contributions c
            where c.gift_id = g.id and c.contributor_id = (select auth.uid())
          )
        )
    )
    or (select public.is_admin())
  );

-- redemption_tokens
drop policy "redemption_tokens_select_participant" on public.redemption_tokens;
drop policy "redemption_tokens_select_admin" on public.redemption_tokens;

create policy "redemption_tokens_select" on public.redemption_tokens
  for select using (
    exists (
      select 1 from public.gifts g
      where g.id = redemption_tokens.gift_id
        and (g.organizer_id = (select auth.uid()) or g.recipient_id = (select auth.uid()))
    )
    or (select public.is_admin())
  );

-- redemptions
drop policy "redemptions_select_participant" on public.redemptions;
drop policy "redemptions_select_admin" on public.redemptions;

create policy "redemptions_select" on public.redemptions
  for select using (
    exists (
      select 1 from public.gifts g
      where g.id = redemptions.gift_id
        and (g.organizer_id = (select auth.uid()) or g.recipient_id = (select auth.uid()))
    )
    or public.is_vendor_staff(vendor_id)
    or (select public.is_admin())
  );

-- bookings
drop policy "bookings_select_participant" on public.bookings;
drop policy "bookings_select_admin" on public.bookings;

create policy "bookings_select" on public.bookings
  for select using (
    user_id = (select auth.uid())
    or exists (
      select 1 from public.vendor_staff vs
      where vs.vendor_id = bookings.vendor_id and vs.user_id = (select auth.uid())
    )
    or (select public.is_admin())
  );

-- concierge_requests
drop policy "concierge_requests_select_own" on public.concierge_requests;
drop policy "concierge_requests_select_admin" on public.concierge_requests;
drop policy "concierge_requests_insert_own" on public.concierge_requests;

create policy "concierge_requests_select" on public.concierge_requests
  for select using (
    user_id = (select auth.uid())
    or agent_id = (select auth.uid())
    or (select public.is_admin())
  );

create policy "concierge_requests_insert_own" on public.concierge_requests
  for insert with check (user_id = (select auth.uid()));

-- disputes
drop policy "disputes_select_own" on public.disputes;
drop policy "disputes_select_admin" on public.disputes;
drop policy "disputes_insert_own" on public.disputes;

create policy "disputes_select" on public.disputes
  for select using (
    raised_by = (select auth.uid())
    or (select public.is_admin())
  );

create policy "disputes_insert_own" on public.disputes
  for insert with check (raised_by = (select auth.uid()));

-- payouts
drop policy "payouts_select_own_vendor" on public.payouts;
drop policy "payouts_select_admin" on public.payouts;

create policy "payouts_select" on public.payouts
  for select using (
    public.is_vendor_staff(vendor_id)
    or (select public.is_admin())
  );

-- vendors
drop policy "vendors_select_own" on public.vendors;
drop policy "vendors_select_admin" on public.vendors;

create policy "vendors_select" on public.vendors
  for select using (
    public.is_vendor_staff(id)
    or (select public.is_admin())
  );

-- vendor_staff
drop policy "vendor_staff_select_own_vendor" on public.vendor_staff;
drop policy "vendor_staff_select_admin" on public.vendor_staff;

create policy "vendor_staff_select" on public.vendor_staff
  for select using (
    public.is_vendor_staff(vendor_id)
    or (select public.is_admin())
  );

-- vendor_offers
drop policy "vendor_offers_select_own_vendor" on public.vendor_offers;
drop policy "vendor_offers_select_admin" on public.vendor_offers;

create policy "vendor_offers_select" on public.vendor_offers
  for select using (
    public.is_vendor_staff(vendor_id)
    or (select public.is_admin())
  );
