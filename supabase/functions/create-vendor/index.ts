import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";
import { parseBusinessFields } from "../_shared/vendorProfile.ts";

const VENDOR_CATEGORIES = ["nightlife", "restaurant", "hotel", "beauty", "transportation", "events"];
const TIERS = ["silver", "gold", "platinum", "diamond"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const body = await req.json();
    const { name, category, tier_eligibility, hours, lat, lng } = body;

    const business = parseBusinessFields(body);
    if ("error" in business) {
      return jsonError(business.error, 400);
    }
    if (typeof name !== "string" || name.trim().length === 0) {
      return jsonError("name is required", 400);
    }
    if (typeof category !== "string" || !VENDOR_CATEGORIES.includes(category)) {
      return jsonError("Invalid category", 400);
    }
    if (
      !Array.isArray(tier_eligibility) ||
      !tier_eligibility.every((t: unknown) => typeof t === "string" && TIERS.includes(t))
    ) {
      return jsonError("Invalid tier_eligibility", 400);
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

    const { data: existing } = await admin
      .from("vendors")
      .select("id")
      .eq("owner_id", user.id)
      .maybeSingle();
    if (existing) {
      return jsonError("You already have a vendor profile", 400);
    }

    const hasLocation = typeof lat === "number" && typeof lng === "number";

    const { data: vendor, error: insertErr } = await admin
      .from("vendors")
      .insert({
        owner_id: user.id,
        name,
        category,
        tier_eligibility,
        hours: hours ?? null,
        location: hasLocation ? `POINT(${lng} ${lat})` : null,
        kyb_status: "pending",
        ...business.fields,
      })
      .select("id")
      .single();
    if (insertErr) throw insertErr;

    const { error: roleErr } = await admin
      .from("user_roles")
      .upsert({ user_id: user.id, role: "vendor" }, { onConflict: "user_id,role" });
    if (roleErr) throw roleErr;

    return new Response(JSON.stringify({ id: vendor.id }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("create-vendor error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
