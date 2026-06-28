import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

const VENDOR_CATEGORIES = ["nightlife", "restaurant", "hotel", "beauty", "transportation", "events"];
const TIERS = ["silver", "gold", "platinum", "diamond"];
const PAYOUT_SCHEDULES = ["manual", "daily", "weekly"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { name, category, tier_eligibility, hours, lat, lng, photo_urls, resubmit, payout_schedule } =
      await req.json();

    if (category !== undefined && !VENDOR_CATEGORIES.includes(category)) {
      return jsonError("Invalid category", 400);
    }
    if (payout_schedule !== undefined && !PAYOUT_SCHEDULES.includes(payout_schedule)) {
      return jsonError("Invalid payout_schedule", 400);
    }
    if (
      tier_eligibility !== undefined &&
      (!Array.isArray(tier_eligibility) ||
        !tier_eligibility.every((t: unknown) => typeof t === "string" && TIERS.includes(t)))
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
    const { data: vendor, error: vendorErr } = await admin
      .from("vendors")
      .select("id, kyb_status")
      .eq("owner_id", user.id)
      .single();
    if (vendorErr || !vendor) {
      return jsonError("No vendor profile found", 404);
    }

    const updates: Record<string, unknown> = {};
    if (name !== undefined) updates.name = name;
    if (category !== undefined) updates.category = category;
    if (tier_eligibility !== undefined) updates.tier_eligibility = tier_eligibility;
    if (hours !== undefined) updates.hours = hours;
    if (typeof lat === "number" && typeof lng === "number") {
      updates.location = `POINT(${lng} ${lat})`;
    }
    if (photo_urls !== undefined) updates.photo_urls = photo_urls;
    if (payout_schedule !== undefined) updates.payout_schedule = payout_schedule;
    if (resubmit === true && vendor.kyb_status === "rejected") {
      updates.kyb_status = "pending";
    }

    if (Object.keys(updates).length === 0) {
      return jsonError("No fields to update", 400);
    }

    const { error: updateErr } = await admin.from("vendors").update(updates).eq("id", vendor.id);
    if (updateErr) throw updateErr;

    return new Response(JSON.stringify({ updated: true }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("update-vendor error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
