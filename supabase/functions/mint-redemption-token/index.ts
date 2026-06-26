import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

const TOKEN_TTL_SECONDS = 30;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { gift_id } = await req.json();
    if (typeof gift_id !== "string") {
      return jsonError("gift_id is required", 400);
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

    const { data: withinLimit, error: rateLimitErr } = await admin.rpc("check_rate_limit", {
      p_bucket_key: `mint-redemption-token:${gift_id}`,
      p_max_events: 12,
      p_window: "1 minute",
    });
    if (rateLimitErr) throw rateLimitErr;
    if (!withinLimit) {
      return jsonError("Slow down a little and try again", 429);
    }

    const { data: gift, error: giftErr } = await admin
      .from("gifts")
      .select("id, status, recipient_id, balance")
      .eq("id", gift_id)
      .single();
    if (giftErr || !gift) {
      return jsonError("Gift not found", 404);
    }
    if (gift.recipient_id !== user.id) {
      return jsonError("Not authorized to redeem this gift", 403);
    }
    if (gift.status !== "active") {
      return jsonError("This gift isn't redeemable right now", 400);
    }
    if (gift.balance <= 0) {
      return jsonError("This gift has no remaining balance", 400);
    }

    const nowIso = new Date().toISOString();

    // Rotating: invalidate any still-live token before minting the next one,
    // so only one token is ever valid for this gift at a time.
    await admin
      .from("redemption_tokens")
      .update({ used_at: nowIso })
      .eq("gift_id", gift_id)
      .is("used_at", null)
      .gt("expires_at", nowIso);

    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + TOKEN_TTL_SECONDS * 1000).toISOString();

    const { error: insertErr } = await admin
      .from("redemption_tokens")
      .insert({ gift_id, token, expires_at: expiresAt });
    if (insertErr) throw insertErr;

    return new Response(JSON.stringify({ token, expires_at: expiresAt, gift_id }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("mint-redemption-token error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
