// Runs migrations 0066 + 0067 verbatim against PGlite (in-process Postgres)
// on top of minimal stubs of the tables/functions they depend on.
// Run: pnpm test (or node supabase/tests/deals.sql.test.mjs)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";

const dir = join(dirname(fileURLToPath(import.meta.url)), "../migrations");
const db = new PGlite();

await db.exec(`
  create role anon; create role authenticated; create role service_role;
  create schema auth; create schema app;
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
  create type public.tier as enum ('silver', 'gold', 'platinum', 'diamond');
  create table public.users (id uuid primary key, display_name text, current_tier public.tier);
  create table public.vendors (
    id uuid primary key, owner_id uuid, name text not null,
    kyb_status text not null default 'verified', suspended_at timestamptz,
    tier_eligibility public.tier[] not null default '{}'
  );
  create table public.vendor_staff (vendor_id uuid, user_id uuid);
  create function public.is_vendor_staff(check_vendor_id uuid) returns boolean language sql stable as $$
    select exists (select 1 from public.vendors v where v.id = check_vendor_id and v.owner_id = auth.uid())
        or exists (select 1 from public.vendor_staff s where s.vendor_id = check_vendor_id and s.user_id = auth.uid())
  $$;
  create function public.is_admin() returns boolean language sql stable as $$ select false $$;
  grant usage on schema public, app, auth to authenticated;
  grant select on all tables in schema public to authenticated;
`);
for (const f of ["0066_deals.sql", "0067_deal_claims.sql"]) {
  await db.exec(readFileSync(join(dir, f), "utf8"));
}
await db.exec(`grant select on public.deals, public.deal_claims to authenticated;`);

const U = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;
const [GOLD, GOLD2, SILVER, NOTIER, OWNER, OTHER_OWNER] = [1, 2, 3, 4, 5, 6].map(U);
const [VENDOR, OTHER_VENDOR] = [U(10), U(11)];
await db.exec(`
  insert into users values ('${GOLD}', 'Gold One', 'gold'), ('${GOLD2}', 'Gold Two', 'gold'),
    ('${SILVER}', 'Silver', 'silver'), ('${NOTIER}', 'No tier', null),
    ('${OWNER}', 'Owner', null), ('${OTHER_OWNER}', 'Other owner', null);
  insert into vendors (id, owner_id, name, tier_eligibility) values
    ('${VENDOR}', '${OWNER}', 'Aerie', '{gold,platinum,diamond}'),
    ('${OTHER_VENDOR}', '${OTHER_OWNER}', 'Elsewhere', '{gold}');
`);

let n = 100;
async function deal(fields = {}) {
  const d = { vendor_id: VENDOR, headline: "Deal", original_price: 100, promo_price: 50,
    max_per_user: 1, expires_at: "2099-01-01T00:00:00Z", ...fields };
  const cols = Object.keys(d);
  const { rows } = await db.query(
    `insert into deals (${cols.join(",")}) values (${cols.map((_, i) => `$${i + 1}`).join(",")}) returning id`,
    Object.values(d));
  return rows[0].id;
}
const claim = async (user, dealId, req = U(n++)) =>
  (await db.query(`select * from app.claim_deal($1, $2, $3)`, [user, dealId, req])).rows[0];
const rejects = async (p, msg) => assert.rejects(p, (e) => { assert.match(e.message, msg); return true; });
const today = new Date().toISOString().slice(0, 10);
const redeem = async (code, vendor = VENDOR, date = today) =>
  (await db.query(`select * from app.redeem_deal_claim($1, $2, $3, $4)`, [code, vendor, OWNER, date])).rows[0];

// --- deals table constraints -------------------------------------------
await rejects(deal({ promo_price: 100 }), /check constraint/);
await rejects(deal({ headline: "x".repeat(81) }), /check constraint/);
await rejects(deal({ max_per_user: 0 }), /check constraint/);

// --- claim: happy path + idempotent replay ------------------------------
const d1 = await deal();
const c1 = await claim(GOLD, d1, U(900));
assert.equal(c1.status, "claimed");
assert.match(c1.code, /^deal_[0-9a-f]{32}$/);
assert.equal((await claim(GOLD, d1, U(900))).id, c1.id, "same request_id returns same claim");
const d1b = await deal();
await rejects(claim(GOLD, d1b, U(900)), /different deal/);

// --- per-member limit -----------------------------------------------------
await rejects(claim(GOLD, d1), /reached the limit/);
const d2 = await deal({ max_per_user: 2 });
await claim(GOLD, d2); await claim(GOLD, d2);
await rejects(claim(GOLD, d2), /reached the limit/);

// --- inventory cap --------------------------------------------------------
const d3 = await deal({ inventory_cap: 1 });
await claim(GOLD, d3);
await rejects(claim(GOLD2, d3), /sold out/);

// --- availability + tier --------------------------------------------------
await rejects(claim(GOLD, await deal({ active: false })), /no longer available/);
const dExp = await deal();
await db.query(`update deals set expires_at = now() - interval '1 second' where id = $1`, [dExp]);
await rejects(claim(GOLD, dExp), /no longer available/);
await rejects(claim(SILVER, await deal()), /not available on your membership/);
await rejects(claim(NOTIER, await deal()), /not available on your membership/);
await db.exec(`update vendors set suspended_at = now() where id = '${VENDOR}'`);
await rejects(claim(GOLD, await deal()), /not available on your membership/);
await db.exec(`update vendors set suspended_at = null where id = '${VENDOR}'`);
await rejects(claim(GOLD, U(999)), /Deal not found/);

// --- redeem ---------------------------------------------------------------
await rejects(redeem(c1.code, OTHER_VENDOR), /Invalid code/, "other vendor can't redeem");
await rejects(redeem("deal_nope"), /Invalid code/);
await rejects(redeem(c1.code, VENDOR, "2000-01-01"), /Invalid local date/);
const r1 = await redeem(c1.code);
assert.equal(r1.already_redeemed, false);
assert.ok(r1.redeemed_at);
const r2 = await redeem(c1.code);
assert.equal(r2.already_redeemed, true, "repeat scan is idempotent");
assert.equal(String(r2.redeemed_at), String(r1.redeemed_at));

const dBlack = await deal({ blackout_dates: `{${today}}` });
const cBlack = await claim(GOLD, dBlack);
await rejects(redeem(cBlack.code), /blackout/);

const dPause = await deal();
const cPause = await claim(GOLD, dPause);
await db.query(`update deals set active = false where id = $1`, [dPause]);
assert.equal((await redeem(cPause.code)).already_redeemed, false, "paused deal's claims still honored");

const dExp2 = await deal();
const cExp2 = await claim(GOLD, dExp2);
await db.query(`update deals set expires_at = now() - interval '1 second' where id = $1`, [dExp2]);
await rejects(redeem(cExp2.code), /expired/);

// --- RLS + list_my_deal_claims as an authenticated member -----------------
await db.exec(`set role authenticated; select set_config('test.uid', '${GOLD}', false);`);
const mine = (await db.query(`select * from deal_claims`)).rows;
assert.ok(mine.length > 0 && mine.every((r) => r.user_id === GOLD), "member sees only own claims");
const listed = (await db.query(`select * from app.list_my_deal_claims()`)).rows;
assert.equal(listed.length, mine.length);
assert.equal(listed[0].vendor_name, "Aerie");
await db.exec(`select set_config('test.uid', '${GOLD2}', false);`);
assert.equal((await db.query(`select * from deal_claims`)).rows.length, 0, "member with no claims sees none");
await rejects(db.query(`insert into deal_claims (deal_id, user_id, request_id) values ('${d1}', '${GOLD2}', '${U(5)}')`), /permission denied/);
await rejects(db.query(`update deal_claims set status = 'redeemed'`), /permission denied/);
await rejects(db.query(`select app.claim_deal('${GOLD2}', '${d1}', '${U(6)}')`), /permission denied/);
await rejects(db.query(`insert into deals (vendor_id, headline, original_price, promo_price, expires_at) values ('${VENDOR}', 'x', 2, 1, now())`), /permission denied/);

// Vendor owner sees all claims on their deals; another vendor sees none.
await db.exec(`select set_config('test.uid', '${OWNER}', false);`);
assert.equal((await db.query(`select * from deal_claims`)).rows.length, 7, "owner sees all 7 claims on their deals");
await db.exec(`select set_config('test.uid', '${OTHER_OWNER}', false);`);
assert.equal((await db.query(`select * from deal_claims`)).rows.length, 0);

// Members only see live deals (paused/expired hidden); silver sees none here.
await db.exec(`select set_config('test.uid', '${GOLD}', false);`);
const visible = (await db.query(`select active, expires_at from deals`)).rows;
assert.ok(visible.length > 0 && visible.every((d) => d.active && new Date(d.expires_at) > new Date()));
await db.exec(`select set_config('test.uid', '${SILVER}', false);`);
assert.equal((await db.query(`select * from deals`)).rows.length, 0);

console.log("deal SQL: all checks passed");
