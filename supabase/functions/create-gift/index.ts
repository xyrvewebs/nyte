import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

const TIERS = ["silver", "gold", "platinum", "diamond"];
const DEADLINE_BEHAVIORS = ["activate_partial", "require_full"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const body = await req.json();
    const {
      recipient_name,
      recipient_contact,
      occasion,
      tier,
      target_amount,
      venue_lock,
      deadline,
      deadline_behavior,
      message,
    } = body;

    if (typeof recipient_name !== "string" || recipient_name.trim().length === 0) {
      return jsonError("recipient_name is required", 400);
    }
    if (typeof recipient_contact !== "string" || recipient_contact.trim().length < 3) {
      return jsonError("recipient_contact is required", 400);
    }
    if (typeof target_amount !== "number" || target_amount <= 0) {
      return jsonError("target_amount must be a positive number", 400);
    }
    if (tier !== undefined && !TIERS.includes(tier)) {
      return jsonError("Invalid tier", 400);
    }
    if (deadline_behavior !== undefined && !DEADLINE_BEHAVIORS.includes(deadline_behavior)) {
      return jsonError("Invalid deadline_behavior", 400);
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
    const { data: gift, error: insertErr } = await admin
      .from("gifts")
      .insert({
        organizer_id: user.id,
        recipient_name,
        recipient_contact,
        occasion: occasion ?? null,
        tier: tier ?? null,
        target_amount,
        venue_lock: venue_lock ?? null,
        deadline: deadline ?? null,
        deadline_behavior: deadline_behavior ?? "require_full",
        message: message ?? null,
      })
      .select("id")
      .single();
    if (insertErr) throw insertErr;

    const webAppUrl = Deno.env.get("WEB_APP_URL") ?? "http://localhost:3000";

    return new Response(JSON.stringify({ id: gift.id, url: `${webAppUrl}/g/${gift.id}` }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("create-gift error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
