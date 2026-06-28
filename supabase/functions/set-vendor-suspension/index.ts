import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { isAdmin } from "../_shared/adminAuth.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { vendor_id, suspended } = await req.json();
    if (typeof vendor_id !== "string") {
      return jsonError("vendor_id is required", 400);
    }
    if (typeof suspended !== "boolean") {
      return jsonError("suspended must be a boolean", 400);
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

    const { data: updated, error: updateErr } = await admin
      .from("vendors")
      .update({ suspended_at: suspended ? new Date().toISOString() : null })
      .eq("id", vendor_id)
      .select("id")
      .maybeSingle();
    if (updateErr) throw updateErr;
    if (!updated) {
      return jsonError("Vendor not found", 404);
    }

    return new Response(JSON.stringify({ suspended }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("set-vendor-suspension error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
