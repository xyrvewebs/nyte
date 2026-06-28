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
    const { vendor_id, decision, note } = await req.json();
    if (typeof vendor_id !== "string") {
      return jsonError("vendor_id is required", 400);
    }
    if (decision !== "verified" && decision !== "rejected") {
      return jsonError("decision must be 'verified' or 'rejected'", 400);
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

    const { data: adminRole } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!adminRole) {
      return jsonError("Not authorized", 403);
    }

    const { data: updated, error: updateErr } = await admin
      .from("vendors")
      .update({ kyb_status: decision })
      .eq("id", vendor_id)
      .select("id")
      .maybeSingle();
    if (updateErr) throw updateErr;
    if (!updated) {
      return jsonError("Vendor not found", 404);
    }

    console.log(`Vendor ${vendor_id} ${decision} by admin ${user.id}${note ? `: ${note}` : ""}`);

    return new Response(JSON.stringify({ reviewed: true }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("review-vendor-kyb error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
