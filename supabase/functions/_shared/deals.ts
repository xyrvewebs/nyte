// Validates a create-deal body. Mirrors createDealSchema in @nyte/shared and
// the CHECK constraints in migration 0066 — re-checked here because the Edge
// Function is the trust boundary. Returns the exact row to insert (minus
// vendor_id), so no unvalidated key can reach the database.
export function parseDeal(
  body: Record<string, unknown>,
  now = new Date(),
): { deal: Record<string, unknown> } | { error: string } {
  const {
    headline,
    whats_included,
    original_price,
    promo_price,
    inventory_cap,
    max_per_user,
    expires_at,
    blackout_dates,
    min_age,
    booking_requirements,
    location_restrictions,
  } = body;

  if (typeof headline !== "string" || headline.trim().length < 1 || headline.trim().length > 80) {
    return { error: "headline is required (max 80 characters)" };
  }

  const included = whats_included ?? [];
  if (
    !Array.isArray(included) ||
    included.length > 10 ||
    !included.every((s) => typeof s === "string" && s.trim().length > 0 && s.trim().length <= 120)
  ) {
    return { error: "whats_included must be up to 10 items of at most 120 characters" };
  }

  if (!isMoney(original_price) || original_price <= 0 || original_price > 100000) {
    return { error: "original_price must be a positive amount" };
  }
  if (!isMoney(promo_price) || promo_price < 0) {
    return { error: "promo_price must be zero or more" };
  }
  if (promo_price >= original_price) {
    return { error: "promo_price must be less than original_price" };
  }

  if (inventory_cap != null && !isIntIn(inventory_cap, 1, 1_000_000)) {
    return { error: "inventory_cap must be a whole number of at least 1, or empty for unlimited" };
  }
  if (!isIntIn(max_per_user, 1, 10)) {
    return { error: "max_per_user must be between 1 and 10" };
  }

  if (typeof expires_at !== "string" || Number.isNaN(Date.parse(expires_at))) {
    return { error: "expires_at must be a date" };
  }
  if (new Date(expires_at) <= now) {
    return { error: "expires_at must be in the future" };
  }

  const blackout = blackout_dates ?? [];
  if (
    !Array.isArray(blackout) ||
    blackout.length > 100 ||
    !blackout.every((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)))
  ) {
    return { error: "blackout_dates must be up to 100 dates (YYYY-MM-DD)" };
  }

  if (min_age != null && !isIntIn(min_age, 1, 99)) {
    return { error: "min_age must be between 1 and 99" };
  }

  for (const [key, v] of [
    ["booking_requirements", booking_requirements],
    ["location_restrictions", location_restrictions],
  ] as const) {
    if (v != null && (typeof v !== "string" || v.trim().length > 500)) {
      return { error: `${key} must be at most 500 characters` };
    }
  }

  return {
    deal: {
      headline: headline.trim(),
      whats_included: (included as string[]).map((s) => s.trim()),
      original_price,
      promo_price,
      inventory_cap: inventory_cap ?? null,
      max_per_user,
      expires_at,
      blackout_dates: [...new Set(blackout as string[])].sort(),
      min_age: min_age ?? null,
      booking_requirements: (booking_requirements as string | undefined)?.trim() || null,
      location_restrictions: (location_restrictions as string | undefined)?.trim() || null,
    },
  };
}

// Finite, non-negative, at most 2 decimal places (matches numeric(10, 2)).
function isMoney(v: unknown): v is number {
  // Tolerance, not ===: 1.13 * 100 is 112.99999999999999 in float math.
  return typeof v === "number" && Number.isFinite(v) && v >= 0 && Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
}

function isIntIn(v: unknown, min: number, max: number): v is number {
  return Number.isInteger(v) && (v as number) >= min && (v as number) <= max;
}
