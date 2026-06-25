-- Defense in depth on top of RLS: these tables already have no client
-- write policy (so a write is denied even with the underlying grant), but
-- explicitly revoking the grant itself means a future migration that
-- accidentally added a permissive write policy still couldn't open these
-- tables back up — both the grant and a policy are required for access,
-- and now only the policy half could ever exist. subscriptions is included
-- because it's already governed by this same webhook-only-write rule.
revoke insert, update, delete on public.subscriptions from authenticated, anon;
revoke insert, update, delete on public.nytecoin_ledger from authenticated, anon;
revoke insert, update, delete on public.contributions from authenticated, anon;
revoke insert, update, delete on public.ledger_entries from authenticated, anon;
revoke insert, update, delete on public.redemptions from authenticated, anon;
revoke insert, update, delete on public.payouts from authenticated, anon;

-- Clients keep read access only (already governed by each table's select
-- policies); all writes happen via SECURITY DEFINER functions or
-- service_role Edge Functions, which connect as a role that was never
-- revoked here.
grant select on public.subscriptions, public.nytecoin_ledger, public.contributions,
  public.ledger_entries, public.redemptions, public.payouts to authenticated;
