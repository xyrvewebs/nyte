-- A vendor's purchasable catalog. Browsing isn't tier-gated (same as a
-- public menu); tier eligibility is enforced at add-to-cart/checkout
-- time instead, mirroring create-booking's re-validation pattern.
create table public.store_items (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors (id) on delete cascade,
  name text not null,
  description text,
  price numeric not null check (price > 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index store_items_vendor_id_idx on public.store_items (vendor_id);
alter table public.store_items enable row level security;
create policy "store_items_select" on public.store_items
  for select using (
    (active and exists (
      select 1 from public.vendors v
      where v.id = store_items.vendor_id and v.kyb_status = 'verified' and v.suspended_at is null
    ))
    or public.is_vendor_staff(vendor_id)
    or public.is_admin()
  );
-- No client write — vendor manages via create-store-item/update-store-item
-- Edge Functions (owner/staff), same posture as every other vendor table.
-- No matching write policy exists, so revoke the stale default grants too
-- (same defense-in-depth cleanup as migrations 0052/0055).
revoke insert, update, delete on public.store_items from authenticated, anon;

-- Pre-checkout cart state. Not a money table — mutable, abandonable,
-- self-owned — same reasoning concierge_requests uses for direct
-- client writes.
create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  store_item_id uuid not null references public.store_items (id) on delete cascade,
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  unique (user_id, store_item_id)
);
alter table public.cart_items enable row level security;
create policy "cart_items_all_own" on public.cart_items
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create type public.order_status as enum ('pending', 'paid', 'preparing', 'ready', 'fulfilled', 'canceled');

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors (id) on delete cascade,
  buyer_id uuid not null references public.users (id) on delete cascade,
  is_gift boolean not null default false,
  recipient_name text,
  recipient_contact text,
  total_amount numeric not null check (total_amount > 0),
  currency text not null default 'USD',
  status public.order_status not null default 'pending',
  processor_ref text unique,
  nytecoin_earned numeric not null default 0,
  payout_id uuid references public.payouts (id) on delete set null,
  settled_at timestamptz,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  fulfilled_at timestamptz
);
create index orders_vendor_id_idx on public.orders (vendor_id);
create index orders_buyer_id_idx on public.orders (buyer_id);
create index orders_unsettled_idx on public.orders (vendor_id) where settled_at is null;
alter table public.orders enable row level security;
create policy "orders_select_participant" on public.orders
  for select using (buyer_id = auth.uid() or public.is_vendor_staff(vendor_id) or public.is_admin());
-- No client write — created by create-order-checkout-session (pending),
-- flipped to paid by the Stripe webhook, advanced by update-order-status
-- (vendor), settled by app.create_vendor_payout. Same shape as redemptions.
revoke insert, update, delete on public.orders from authenticated, anon;

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  store_item_id uuid references public.store_items (id) on delete set null,
  name text not null,
  unit_price numeric not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0)
);
create index order_items_order_id_idx on public.order_items (order_id);
alter table public.order_items enable row level security;
create policy "order_items_select_via_order" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (o.buyer_id = auth.uid() or public.is_vendor_staff(o.vendor_id) or public.is_admin())
    )
  );
revoke insert, update, delete on public.order_items from authenticated, anon;

-- Single-vendor counterpart to list_public_vendors (which only filters
-- by category) — needed for the store detail page to fetch one vendor
-- by id with the same tier/verified/suspended checks.
create or replace function app.get_public_vendor(p_vendor_id uuid)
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
  where v.id = p_vendor_id
    and v.kyb_status = 'verified'
    and v.suspended_at is null
    and (select u.current_tier from public.users u where u.id = auth.uid()) = any (v.tier_eligibility);
$$;
revoke all on function app.get_public_vendor(uuid) from public;
grant execute on function app.get_public_vendor(uuid) to authenticated;

-- Public-safe order lookup for a gift recipient who may have no account
-- at all — mirrors app.get_public_gift exactly: SECURITY DEFINER, safe
-- column projection only, granted to anon + authenticated.
create or replace function app.get_public_order(p_order_id uuid)
returns table (
  id uuid, vendor_name text, recipient_name text, status public.order_status,
  total_amount numeric, currency text, items jsonb, created_at timestamptz
)
language sql security definer stable set search_path = public, pg_temp
as $$
  select o.id, v.name, o.recipient_name, o.status, o.total_amount, o.currency,
    (select jsonb_agg(jsonb_build_object('name', oi.name, 'quantity', oi.quantity))
     from public.order_items oi where oi.order_id = o.id),
    o.created_at
  from public.orders o join public.vendors v on v.id = o.vendor_id
  where o.id = p_order_id and o.is_gift = true and o.status != 'pending';
$$;
revoke all on function app.get_public_order(uuid) from public;
grant execute on function app.get_public_order(uuid) to anon, authenticated;

-- Extends create_vendor_payout (0050) to settle paid+fulfilled orders
-- alongside redemption drawdowns — otherwise order revenue never
-- actually reaches the vendor.
create or replace function app.create_vendor_payout(p_vendor_id uuid)
returns public.payouts
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_vendor public.vendors;
  v_amount numeric;
  v_payout public.payouts;
begin
  perform pg_advisory_xact_lock(hashtext('vendor_payout:' || p_vendor_id::text));
  select * into v_vendor from public.vendors where id = p_vendor_id;
  if not found then raise exception 'Vendor not found'; end if;

  select
    coalesce((select sum(drawdown_amount) from public.redemptions
              where vendor_id = p_vendor_id and settled_at is null and status = 'approved'), 0)
    + coalesce((select sum(total_amount) from public.orders
                where vendor_id = p_vendor_id and settled_at is null and status = 'fulfilled'), 0)
  into v_amount;

  if v_amount <= 0 then return null; end if;

  insert into public.payouts (vendor_id, amount, currency, method, status)
  values (p_vendor_id, v_amount, v_vendor.currency, 'stripe_connect', 'pending')
  returning * into v_payout;

  update public.redemptions set payout_id = v_payout.id, settled_at = now()
  where vendor_id = p_vendor_id and settled_at is null and status = 'approved';
  update public.orders set payout_id = v_payout.id, settled_at = now()
  where vendor_id = p_vendor_id and settled_at is null and status = 'fulfilled';

  return v_payout;
end;
$$;
revoke all on function app.create_vendor_payout(uuid) from public;
grant execute on function app.create_vendor_payout(uuid) to service_role;
