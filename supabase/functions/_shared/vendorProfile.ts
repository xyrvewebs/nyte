// Business identity fields shared by create-vendor and update-vendor. Mirrors
// vendorBusinessFields in @nyte/shared and the CHECK constraints in migration
// 0065 — the Edge Function re-validates because it is the trust boundary.
// Only keys present in the body are returned; "" clears a field to null.
export function parseBusinessFields(
  body: Record<string, unknown>,
): { fields: Record<string, unknown> } | { error: string } {
  const fields: Record<string, unknown> = {};

  const text = (key: string, max: number, pattern?: RegExp): string | null => {
    const v = body[key];
    if (v === undefined) return null;
    if (typeof v !== "string") return `${key} must be a string`;
    const t = v.trim();
    if (t.length > max) return `${key} must be at most ${max} characters`;
    if (t !== "" && pattern && !pattern.test(t)) return `Invalid ${key}`;
    fields[key] = t === "" ? null : t;
    return null;
  };

  const err =
    text("legal_name", 200) ??
    text("website_url", 500, /^https?:\/\/\S+\.\S+$/i) ??
    text("support_phone", 30, /^\+[1-9]\d{6,14}$/) ??
    text("bio", 500);
  if (err) return { error: err };

  if (body.addresses !== undefined) {
    const a = body.addresses;
    if (
      !Array.isArray(a) ||
      a.length > 20 ||
      !a.every((s) => typeof s === "string" && s.trim().length > 0 && s.trim().length <= 300)
    ) {
      return { error: "Invalid addresses" };
    }
    fields.addresses = a.map((s: string) => s.trim());
  }

  return { fields };
}

// Image URLs a vendor may save: files in its own vendor-photos folder, or
// URLs it already has (seed/legacy rows predate this rule). Blocks pointing a
// public profile at arbitrary external images. Returns only present keys.
export function parseAssetUrls(
  body: Record<string, unknown>,
  opts: {
    supabaseUrl: string;
    vendorId: string;
    current: { photo_urls: string[]; logo_url: string | null };
  },
): { fields: Record<string, unknown> } | { error: string } {
  const prefix = `${opts.supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/vendor-photos/${opts.vendorId}/`;
  const allowed = (u: unknown, existing: (string | null)[]) => {
    if (typeof u !== "string") return false;
    if (existing.includes(u)) return true;
    try {
      // Normalized href must be unchanged, so "../other-vendor/x" can't sneak past the prefix.
      return new URL(u).href === u && u.startsWith(prefix) && u.length > prefix.length;
    } catch {
      return false;
    }
  };

  const fields: Record<string, unknown> = {};
  if (body.photo_urls !== undefined) {
    const p = body.photo_urls;
    if (!Array.isArray(p) || p.length > 5 || !p.every((u) => allowed(u, opts.current.photo_urls))) {
      return { error: "Invalid photo_urls — upload photos through the dashboard (max 5)" };
    }
    fields.photo_urls = p;
  }
  if (body.logo_url !== undefined) {
    if (body.logo_url === "") fields.logo_url = null;
    else if (allowed(body.logo_url, [opts.current.logo_url])) fields.logo_url = body.logo_url;
    else return { error: "Invalid logo_url — upload the logo through the dashboard" };
  }
  return { fields };
}
