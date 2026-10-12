// Run: pnpm test (or npx tsx supabase/functions/_shared/vendorProfile.test.ts)
import assert from "node:assert/strict";
import { parseBusinessFields } from "./vendorProfile.ts";

const ok = (body: Record<string, unknown>) => {
  const r = parseBusinessFields(body);
  assert.ok("fields" in r, JSON.stringify(r));
  return r.fields;
};
const bad = (body: Record<string, unknown>) => assert.ok("error" in parseBusinessFields(body));

// Absent keys are not touched; "" clears to null; values are trimmed.
assert.deepEqual(ok({ name: "x" }), {});
assert.deepEqual(ok({ legal_name: "  Apex LLC ", bio: "" }), { legal_name: "Apex LLC", bio: null });
assert.deepEqual(ok({ addresses: [" 1 Main St "] }), { addresses: ["1 Main St"] });

// Website must be http(s) — blocks javascript: hrefs rendered in admin review.
assert.equal(ok({ website_url: "https://apex.com" }).website_url, "https://apex.com");
bad({ website_url: "javascript:alert(1)" });
bad({ website_url: "apex.com" });

// Phone is E.164, same as phoneSchema in @nyte/shared.
assert.equal(ok({ support_phone: "+15558675309" }).support_phone, "+15558675309");
bad({ support_phone: "555-867-5309" });

// Length / type limits match migration 0065.
bad({ bio: "x".repeat(501) });
bad({ legal_name: 42 });
bad({ addresses: "1 Main St" });
bad({ addresses: [""] });
bad({ addresses: Array(21).fill("a") });

console.log("vendorProfile: all checks passed");

// --- parseAssetUrls ---------------------------------------------------------
import { parseAssetUrls } from "./vendorProfile.ts";

const SB = "https://abc.supabase.co";
const mine = `${SB}/storage/v1/object/public/vendor-photos/v1/123-hero.jpg`;
const opts = { supabaseUrl: SB, vendorId: "v1", current: { photo_urls: ["https://picsum.photos/seed/a/800/533"], logo_url: null } };
const assets = (body: Record<string, unknown>) => parseAssetUrls(body, opts);
const assetFields = (body: Record<string, unknown>) => {
  const r = assets(body);
  assert.ok("fields" in r, JSON.stringify(r));
  return r.fields;
};

assert.deepEqual(assetFields({}), {});
assert.deepEqual(assetFields({ photo_urls: [mine] }), { photo_urls: [mine] });
// Legacy URL already on the row can be kept.
assert.deepEqual(assetFields({ photo_urls: ["https://picsum.photos/seed/a/800/533", mine] }).photo_urls.length, 2);
assert.equal(assetFields({ logo_url: "" }).logo_url, null);
assert.equal(assetFields({ logo_url: mine }).logo_url, mine);
assert.ok("error" in assets({ photo_urls: ["https://evil.example/x.png"] }));
assert.ok("error" in assets({ photo_urls: [`${SB}/storage/v1/object/public/vendor-photos/v2/x.png`] })); // other vendor
assert.ok("error" in assets({ photo_urls: [`${SB}/storage/v1/object/public/vendor-photos/v1/../v2/x.png`] }));
assert.ok("error" in assets({ photo_urls: [`${SB}/storage/v1/object/public/vendor-photos/v1/`] }));
assert.ok("error" in assets({ photo_urls: Array(6).fill(mine) }));
assert.ok("error" in assets({ logo_url: "javascript:alert(1)" }));
assert.ok("error" in assets({ photo_urls: "x" }));

console.log("vendorProfile assets: all checks passed");
