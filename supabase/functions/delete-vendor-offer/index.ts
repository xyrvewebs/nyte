import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST" && req.method !== "DELETE") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { offer_id } = await req.json();
    if (typeof offer_id !== "string") {
      return jsonError("offer_id is required", 400);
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

    const { data: offer, error: offerErr } = await admin
      .from("vendor_offers")
      .select("id, vendor_id")
      .eq("id", offer_id)
      .maybeSingle();
    if (offerErr) throw offerErr;
    if (!offer || offer.vendor_id !== vendor.id) {
      return jsonError("Offer not found", 404);
    }

    const { error: deleteErr } = await admin.from("vendor_offers").delete().eq("id", offer_id);
    if (deleteErr) throw deleteErr;

    return new Response(JSON.stringify({ deleted: true }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("delete-vendor-offer error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
