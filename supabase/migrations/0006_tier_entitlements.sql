create table public.tier_entitlements (
  tier public.tier not null,
  feature_key text not null,
  value jsonb not null,
  primary key (tier, feature_key)
);

alter table public.tier_entitlements enable row level security;

create policy "tier_entitlements_select_all" on public.tier_entitlements
  for select using (true);

-- Public, non-PII reference data. Writes are admin-only (service_role / future
-- admin console RPC) — no client write policy in Phase 0.
