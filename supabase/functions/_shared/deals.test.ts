// Run: pnpm test (or npx tsx supabase/functions/_shared/deals.test.ts)
import assert from "node:assert/strict";
import { parseDeal } from "./deals.ts";

const now = new Date("2026-10-11T00:00:00Z");
const base = {
  headline: "50% off go-kart racing",
  original_price: 100,
  promo_price: 49.99,
  max_per_user: 2,
  expires_at: "2027-12-31T23:59:59Z",
};
const ok = (patch: Record<string, unknown> = {}) => {
  const r = parseDeal({ ...base, ...patch }, now);
  assert.ok("deal" in r, JSON.stringify(r));
  return r.deal;
};
const bad = (patch: Record<string, unknown>) => assert.ok("error" in parseDeal({ ...base, ...patch }, now));

// Minimal deal: optional fields default; inventory_cap null = unlimited.
assert.deepEqual(ok(), {
  ...base,
  whats_included: [],
  inventory_cap: null,
  blackout_dates: [],
  min_age: null,
  booking_requirements: null,
  location_restrictions: null,
});

// Unknown keys (vendor_id, active, ...) never pass through.
assert.equal("vendor_id" in ok({ vendor_id: "someone-else" }), false);

// Pricing — spec's own validation-error example.
bad({ promo_price: 100 });
bad({ promo_price: 120 });
bad({ promo_price: -1 });
bad({ original_price: 0 });
bad({ original_price: 10.005 }); // sub-cent
bad({ original_price: "100" });
assert.equal(ok({ promo_price: 0 }).promo_price, 0); // free deal is allowed
assert.equal(ok({ original_price: 1.13, promo_price: 0.07 }).promo_price, 0.07); // float-unsafe cents

// Limits.
assert.equal(ok({ inventory_cap: 500 }).inventory_cap, 500);
bad({ inventory_cap: 0 });
bad({ inventory_cap: 2.5 });
bad({ max_per_user: 0 });
bad({ max_per_user: 11 });
bad({ max_per_user: undefined });

// Dates.
bad({ expires_at: "2026-10-10T00:00:00Z" }); // past
bad({ expires_at: "soon" });
assert.deepEqual(ok({ blackout_dates: ["2026-12-25", "2026-12-24", "2026-12-25"] }).blackout_dates, [
  "2026-12-24",
  "2026-12-25",
]);
bad({ blackout_dates: ["12/25/2026"] });

// Copy limits.
bad({ headline: "" });
bad({ headline: "x".repeat(81) });
bad({ whats_included: Array(11).fill("item") });
bad({ whats_included: [""] });
bad({ booking_requirements: "x".repeat(501) });
assert.equal(ok({ booking_requirements: "  " }).booking_requirements, null);
bad({ min_age: 0 });
assert.equal(ok({ min_age: 21 }).min_age, 21);

console.log("deals: all checks passed");
