-- users_update_own (from 0002, day one) had no WITH CHECK and no column
-- restriction: any authenticated member could UPDATE their own row's
-- current_tier/kyc_status directly via the anon-key client already in
-- the browser. app.accrue_nytecoin (0029) trusts users.current_tier as
-- the NYTECoin multiplier lookup key, so this was a live path to 5x
-- rewards without ever paying for Diamond, plus self-attested KYC. No
-- legitimate client code anywhere in the app writes to users (the only
-- write path is the handle_new_auth_user trigger, security definer,
-- unaffected by this revoke) — so there is zero functionality to break.
drop policy "users_update_own" on public.users;
revoke update on public.users from authenticated, anon;
