import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

const TIERS = ["silver", "gold", "platinum", "diamond"];

function buildActiveWindow(activeFrom?: string, activeTo?: string): string | null {
  if (!activeFrom && !activeTo) return null;
  const lower = activeFrom ? `"${activeFrom}"` : "";
  const upper = activeTo ? `"${activeTo}"` : "";
  return `[${lower},${upper})`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { type, value, tier_target, active_from, active_to } = await req.json();
    if (type !== "pct" && type !== "fixed") {
      return jsonError("type must be 'pct' or 'fixed'", 400);
    }
    if (typeof value !== "number" || value <= 0) {
      return jsonError("value must be a positive number", 400);
    }
    if (tier_target !== undefined && !TIERS.includes(tier_target)) {
      return jsonError("Invalid tier_target", 400);
    }
    if (active_from !== undefined && Number.isNaN(Date.parse(active_from))) {
      return jsonError("Invalid active_from", 400);
    }
    if (active_to !== undefined && Number.isNaN(Date.parse(active_to))) {
      return jsonError("Invalid active_to", 400);
    }
    if (active_from && active_to && new Date(active_from) >= new Date(active_to)) {
      return jsonError("active_from must be before active_to", 400);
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
    const { data: vendor, error: vendorErr } = await admin
      .from("vendors")
      .select("id")
      .eq("owner_id", user.id)
      .single();
    if (vendorErr || !vendor) {
      return jsonError("No vendor profile found", 404);
    }

    const { data: offer, error: insertErr } = await admin
      .from("vendor_offers")
      .insert({
        vendor_id: vendor.id,
        type,
        value,
        tier_target: tier_target ?? null,
        active_window: buildActiveWindow(active_from, active_to),
      })
      .select()
      .single();
    if (insertErr) throw insertErr;

    return new Response(JSON.stringify({ offer }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("create-vendor-offer error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
