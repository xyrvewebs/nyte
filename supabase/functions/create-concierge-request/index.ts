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
    const { category, details } = await req.json();
    if (typeof category !== "string" || category.length < 1) {
      return jsonError("category is required", 400);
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

    // Tier is derived server-side, never trusted from the client — a
    // member can't fabricate a higher tier to bypass the concierge_access
    // entitlement check below.
    const { data: profile, error: profileErr } = await admin
      .from("users")
      .select("current_tier")
      .eq("id", user.id)
      .single();
    if (profileErr || !profile) {
      return jsonError("Profile not found", 404);
    }
    if (!profile.current_tier) {
      return jsonError("An active membership is required for concierge access", 403);
    }

    const { data: entitlement } = await admin
      .from("tier_entitlements")
      .select("value")
      .eq("tier", profile.current_tier)
      .eq("feature_key", "concierge_access")
      .maybeSingle();
    if (entitlement?.value !== true) {
      return jsonError("Concierge access is not included in your tier", 403);
    }

    const { data: request, error: insertErr } = await admin
      .from("concierge_requests")
      .insert({
        user_id: user.id,
        tier: profile.current_tier,
        category,
        details: details ?? null,
      })
      .select()
      .single();
    if (insertErr) throw insertErr;

    return new Response(JSON.stringify({ request }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("create-concierge-request error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
