-- bookings has no fiat-amount column at all; final_amount captured when a
-- booking is marked completed becomes the base amount for
-- app.accrue_nytecoin, mirroring how a redemption's drawdown_amount is
-- the base for that path.
alter table public.bookings add column final_amount numeric;

-- NYTECoin redemption catalog: same posture as tier_entitlements —
-- public read of active items, admin/service-role-managed, no client
-- write policy.
create table public.nytecoin_catalog_items (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  name text not null,
  description text,
  cost_coins numeric not null check (cost_coins > 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index nytecoin_catalog_items_category_idx on public.nytecoin_catalog_items (category);
alter table public.nytecoin_catalog_items enable row level security;
create policy "nytecoin_catalog_items_select_active" on public.nytecoin_catalog_items
  for select using (active);

-- Public-safe vendor browse, callable directly by authenticated members
-- (same pattern as app.get_public_gift). Derives the caller's own tier
-- from users.current_tier internally — never trusts a client-supplied
-- tier — so a member cannot fabricate eligibility for a higher-tier venue.
-- Only verified vendors, only safe columns (no owner_id/stripe/kyb/payout).
create or replace function app.list_public_vendors(p_category text)
returns table (
  id uuid, name text, category text, hours jsonb, photo_urls text[]
)
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select v.id, v.name, v.category, v.hours, v.photo_urls
  from public.vendors v
  where v.category = p_category
    and v.kyb_status = 'verified'
    and (select u.current_tier from public.users u where u.id = auth.uid()) = any (v.tier_eligibility);
$$;
revoke all on function app.list_public_vendors(text) from public;
grant execute on function app.list_public_vendors(text) to authenticated;

-- Debits a member's NYTECoin balance for a catalog item. Idempotent on
-- p_idempotency_key (nytecoin_ledger.source_ref is globally unique).
-- Re-reads cost_coins from the catalog row server-side — never trusts a
-- client-supplied cost. Uses the SAME advisory-lock salt as
-- app.accrue_nytecoin (hashtextextended(user_id, 0)) so an earn and a
-- redeem for the same user can never race each other's balance_after.
create or replace function app.redeem_nytecoin(
  p_user_id uuid,
  p_catalog_item_id uuid,
  p_idempotency_key text
) returns public.nytecoin_ledger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_item public.nytecoin_catalog_items;
  v_prev_balance numeric;
  v_new_balance numeric;
  v_entry public.nytecoin_ledger;
begin
  select * into v_entry from public.nytecoin_ledger where source_ref = p_idempotency_key;
  if found then return v_entry; end if;

  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));

  select * into v_item from public.nytecoin_catalog_items where id = p_catalog_item_id and active;
  if not found then raise exception 'Catalog item not found or inactive'; end if;

  select coalesce(balance_after, 0) into v_prev_balance
  from public.nytecoin_ledger where user_id = p_user_id
  order by created_at desc, id desc limit 1;

  if coalesce(v_prev_balance, 0) < v_item.cost_coins then
    raise exception 'Insufficient NYTECoin balance';
  end if;

  v_new_balance := coalesce(v_prev_balance, 0) - v_item.cost_coins;

  insert into public.nytecoin_ledger (user_id, type, amount, source_ref, balance_after)
  values (p_user_id, 'redeem', -v_item.cost_coins, p_idempotency_key, v_new_balance)
  on conflict (source_ref) do nothing
  returning * into v_entry;

  if not found then
    select * into v_entry from public.nytecoin_ledger where source_ref = p_idempotency_key;
  end if;
  return v_entry;
end;
$$;
revoke all on function app.redeem_nytecoin(uuid, uuid, text) from public;
grant execute on function app.redeem_nytecoin(uuid, uuid, text) to service_role;
