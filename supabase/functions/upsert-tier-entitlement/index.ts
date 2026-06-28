import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { isAdmin } from "../_shared/adminAuth.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

const TIERS = ["silver", "gold", "platinum", "diamond"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { tier, feature_key, value } = await req.json();
    if (!TIERS.includes(tier)) {
      return jsonError("Invalid tier", 400);
    }
    if (typeof feature_key !== "string" || feature_key.length < 1) {
      return jsonError("feature_key is required", 400);
    }
    if (value === undefined) {
      return jsonError("value is required", 400);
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
    if (!(await isAdmin(admin, user.id))) {
      return jsonError("Not authorized", 403);
    }

    const { error: upsertErr } = await admin
      .from("tier_entitlements")
      .upsert({ tier, feature_key, value }, { onConflict: "tier,feature_key" });
    if (upsertErr) throw upsertErr;

    return new Response(JSON.stringify({ updated: true }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("upsert-tier-entitlement error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
