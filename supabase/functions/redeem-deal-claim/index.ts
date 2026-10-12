import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { resolveCallerVendorId } from "../_shared/vendorAuth.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

const CODE = /^deal_[0-9a-f]{32}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

// Raised by app.redeem_deal_claim — safe to show vendor staff as-is.
const KNOWN_ERRORS: Record<string, { status: number; code: string }> = {
  "Invalid code": { status: 404, code: "invalid" },
  "This deal has expired": { status: 410, code: "expired" },
  "This deal is not valid today (blackout date)": { status: 409, code: "blackout" },
  "Invalid local date": { status: 400, code: "invalid" },
};

// confirm: false → preview only (no writes); confirm: true → redeem.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { code, local_date, confirm } = await req.json();
    if (typeof code !== "string" || !CODE.test(code)) {
      return jsonError("Invalid code", 404, "invalid");
    }
    if (typeof local_date !== "string" || !DATE.test(local_date)) {
      return jsonError("local_date is required", 400);
    }

    const requestClient = getSupabaseForRequest(req);
    const {
      data: { user },
      error: userErr,
    } = await requestClient.auth.getUser();
    if (userErr || !user) {
      return jsonError("Not authenticated", 401);
    }

    const admin = getSupabaseAdmin();
    const vendorId = await resolveCallerVendorId(admin, user.id);
    if (!vendorId) {
      return jsonError("Not authorized — no vendor profile or staff access found", 403);
    }

    const { data: withinLimit, error: rateLimitErr } = await admin.rpc("check_rate_limit", {
      p_bucket_key: `redeem-deal:${vendorId}`,
      p_max_events: 60,
      p_window: "1 minute",
    });
    if (rateLimitErr) throw rateLimitErr;
    if (!withinLimit) {
      return jsonError("Too many scans — wait a moment and try again", 429, "rate_limited");
    }

    if (confirm === true) {
      const { data, error } = await admin.schema("app").rpc("redeem_deal_claim", {
        p_code: code,
        p_vendor_id: vendorId,
        p_staff_user_id: user.id,
        p_local_date: local_date,
      });
      if (error) {
        const known = KNOWN_ERRORS[error.message];
        if (known) return jsonError(error.message, known.status, known.code);
        throw error;
      }
      const row = Array.isArray(data) ? data[0] : data;
      return json({ redeemed_at: row.redeemed_at, already_redeemed: row.already_redeemed });
    }

    // Preview: read-only, so staff see what they're honoring before confirming.
    const { data: claim, error: claimErr } = await admin
      .from("deal_claims")
      .select(
        "status, redeemed_at, user_id, deals(vendor_id, headline, whats_included, promo_price, original_price, expires_at, blackout_dates, min_age)"
      )
      .eq("code", code)
      .maybeSingle();
    if (claimErr) throw claimErr;
    const deal = claim?.deals as
      | {
          vendor_id: string;
          headline: string;
          whats_included: string[];
          promo_price: number;
          original_price: number;
          expires_at: string;
          blackout_dates: string[];
          min_age: number | null;
        }
      | null
      | undefined;
    if (!claim || !deal || deal.vendor_id !== vendorId) {
      return jsonError("Invalid code", 404, "invalid");
    }

    const { data: member } = await admin
      .from("users")
      .select("display_name")
      .eq("id", claim.user_id)
      .maybeSingle();

    return json({
      headline: deal.headline,
      whats_included: deal.whats_included,
      promo_price: deal.promo_price,
      original_price: deal.original_price,
      min_age: deal.min_age,
      member_name: member?.display_name ?? null,
      status: claim.status,
      redeemed_at: claim.redeemed_at,
      expired: new Date(deal.expires_at) <= new Date(),
      blackout_today: deal.blackout_dates.includes(local_date),
    });
  } catch (err) {
    console.error("redeem-deal-claim error:", err);
    return jsonError("Could not process this code", 500);
  }
});

function json(body: unknown) {
  return new Response(JSON.stringify(body), {
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}

function jsonError(message: string, status: number, code?: string) {
  return new Response(JSON.stringify({ error: message, code }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
