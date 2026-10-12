import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

// Pause / resume only. Terms (price, limits, expiry) are fixed once published
// so members who already claimed a deal keep what they were shown — to
// change terms, pause the deal and create a new one.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { deal_id, active } = await req.json();
    if (typeof deal_id !== "string") {
      return jsonError("deal_id is required", 400);
    }
    if (typeof active !== "boolean") {
      return jsonError("active must be true or false", 400);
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

    const { data: deal, error: updateErr } = await admin
      .from("deals")
      .update({ active })
      .eq("id", deal_id)
      .eq("vendor_id", vendor.id)
      .select("id")
      .maybeSingle();
    if (updateErr) throw updateErr;
    if (!deal) {
      return jsonError("Deal not found", 404);
    }

    return new Response(JSON.stringify({ updated: true }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("update-deal error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
