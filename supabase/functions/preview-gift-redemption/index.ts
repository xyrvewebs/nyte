import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { resolveCallerVendorId } from "../_shared/vendorAuth.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

const NOT_REDEEMABLE = ["draft", "canceled", "expired", "refunded", "redeemed"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { token } = await req.json();
    if (typeof token !== "string") {
      return jsonError("token is required", 400);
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

    const { data: redemptionToken, error: tokenErr } = await admin
      .from("redemption_tokens")
      .select("gift_id, used_at, expires_at")
      .eq("token", token)
      .maybeSingle();
    if (tokenErr) throw tokenErr;
    if (!redemptionToken) {
      return jsonError("Invalid code", 404, "invalid");
    }
    if (redemptionToken.used_at) {
      return jsonError("This code has already been used", 400, "used");
    }
    if (new Date(redemptionToken.expires_at) <= new Date()) {
      return jsonError("This code has expired — ask them to refresh their QR", 400, "expired");
    }

    const { data: gift, error: giftErr } = await admin
      .from("gifts")
      .select("tier, balance, balance_currency, status, recipient_name, occasion")
      .eq("id", redemptionToken.gift_id)
      .single();
    if (giftErr || !gift) {
      return jsonError("Gift not found", 404, "invalid");
    }
    if (NOT_REDEEMABLE.includes(gift.status)) {
      return jsonError(`This gift is not redeemable (status: ${gift.status})`, 400, "not_redeemable");
    }

    let offer: { type: string; value: number } | null = null;
    if (gift.tier) {
      const { data: offerRow } = await admin
        .schema("app")
        .rpc("get_active_vendor_offer", { p_vendor_id: vendorId, p_tier: gift.tier });
      const found = Array.isArray(offerRow) ? offerRow[0] : offerRow;
      // get_active_vendor_offer returns a single composite row, not
      // SETOF — when nothing matches, that's an all-null row (id: null),
      // not an absent one. Check a real column, not object truthiness.
      if (found?.id) offer = { type: found.type, value: found.value };
    }

    return new Response(
      JSON.stringify({
        tier: gift.tier,
        balance: gift.balance,
        balance_currency: gift.balance_currency,
        status: gift.status,
        recipient_name: gift.recipient_name,
        occasion: gift.occasion,
        offer,
      }),
      { headers: { ...internalCorsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("preview-gift-redemption error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number, code?: string) {
  return new Response(JSON.stringify({ error: message, code }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
