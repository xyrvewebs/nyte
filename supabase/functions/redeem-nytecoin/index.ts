import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { catalog_item_id, idempotency_key } = await req.json();
    if (typeof catalog_item_id !== "string") {
      return jsonError("catalog_item_id is required", 400);
    }
    if (typeof idempotency_key !== "string" || idempotency_key.length < 1) {
      return jsonError("idempotency_key is required", 400);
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
    const { data: entry, error: redeemErr } = await admin
      .schema("app")
      .rpc("redeem_nytecoin", {
        p_user_id: user.id,
        p_catalog_item_id: catalog_item_id,
        p_idempotency_key: idempotency_key,
      })
      .single();
    if (redeemErr) {
      const code = redeemErr.message.includes("Insufficient")
        ? "insufficient_balance"
        : redeemErr.message.includes("not found or inactive")
          ? "invalid_item"
          : undefined;
      return jsonError(redeemErr.message, 400, code);
    }

    return new Response(JSON.stringify({ entry }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("redeem-nytecoin error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number, code?: string) {
  return new Response(JSON.stringify({ error: message, code }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
