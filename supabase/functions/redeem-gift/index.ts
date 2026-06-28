import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { resolveCallerVendorId } from "../_shared/vendorAuth.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

function errorCode(message: string): string | undefined {
  if (message.includes("expired")) return "expired";
  if (message.includes("already been used")) return "used";
  if (message.includes("Invalid redemption token") || message.includes("Gift not found")) {
    return "invalid";
  }
  if (message.includes("not redeemable") || message.includes("no remaining balance")) {
    return "not_redeemable";
  }
  if (message.includes("Rate limit")) return "rate_limited";
  if (message.includes("Not authorized")) return "not_authorized";
  return undefined;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { token, bill_amount } = await req.json();
    if (typeof token !== "string") {
      return jsonError("token is required", 400);
    }
    if (typeof bill_amount !== "number" || bill_amount <= 0) {
      return jsonError("bill_amount must be a positive number", 400);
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
      .select("gift_id")
      .eq("token", token)
      .maybeSingle();
    if (tokenErr) throw tokenErr;
    if (!redemptionToken) {
      return jsonError("Invalid code", 404, "invalid");
    }

    const { data: gift, error: giftErr } = await admin
      .from("gifts")
      .select("tier, recipient_id")
      .eq("id", redemptionToken.gift_id)
      .single();
    if (giftErr || !gift) {
      return jsonError("Gift not found", 404, "invalid");
    }

    let discountApplied = 0;
    if (gift.tier) {
      const { data: offerRow } = await admin
        .schema("app")
        .rpc("get_active_vendor_offer", { p_vendor_id: vendorId, p_tier: gift.tier });
      const offer = Array.isArray(offerRow) ? offerRow[0] : offerRow;
      // Same non-SETOF caveat as preview-gift-redemption: a no-match
      // result is an all-null row, not an absent one.
      if (offer?.id) {
        discountApplied =
          offer.type === "pct"
            ? Math.round(bill_amount * (offer.value / 100) * 100) / 100
            : Math.min(offer.value, bill_amount);
      }
    }

    const { data: redemption, error: redeemErr } = await admin.schema("app").rpc("redeem", {
      p_gift_id: redemptionToken.gift_id,
      p_token: token,
      p_vendor_id: vendorId,
      p_bill_amount: bill_amount,
      p_idempotency_key: token,
      p_discount_applied: discountApplied,
    });
    if (redeemErr) {
      return jsonError(redeemErr.message, 400, errorCode(redeemErr.message));
    }

    // A redemption must never fail because the recipient isn't a paying
    // member — NYTECoin is a bonus on top, not a gate. Skip silently if
    // there's no claimed recipient or no active tier to look up a
    // multiplier for.
    if (gift.recipient_id) {
      // supabase-js never rejects on an RPC error, it resolves with
      // { error } — check it explicitly rather than try/catch.
      const { error: accrueErr } = await admin.schema("app").rpc("accrue_nytecoin", {
        p_user_id: gift.recipient_id,
        p_base_amount: redemption.drawdown_amount,
        p_source_ref: `redemption:${redemption.id}`,
      });
      if (accrueErr && !accrueErr.message.includes("No NYTECoin multiplier found")) {
        console.error("redeem-gift: accrue_nytecoin failed:", accrueErr);
      }
    }

    const effectiveBill = Math.max(bill_amount - discountApplied, 0);
    const overage = Math.max(effectiveBill - redemption.drawdown_amount, 0);

    return new Response(
      JSON.stringify({
        redemption,
        discount_applied: discountApplied,
        overage,
      }),
      { headers: { ...internalCorsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("redeem-gift error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number, code?: string) {
  return new Response(JSON.stringify({ error: message, code }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
