import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { isAdmin } from "../_shared/adminAuth.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

const STATUSES = ["investigating", "resolved", "rejected"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { dispute_id, status, resolution_note } = await req.json();
    if (typeof dispute_id !== "string") {
      return jsonError("dispute_id is required", 400);
    }
    if (!STATUSES.includes(status)) {
      return jsonError("Invalid status", 400);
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

    const updates: Record<string, unknown> = { status };
    if (resolution_note !== undefined) updates.resolution_note = resolution_note;
    if (status === "resolved" || status === "rejected") {
      updates.resolved_at = new Date().toISOString();
    }

    const { data: updated, error: updateErr } = await admin
      .from("disputes")
      .update(updates)
      .eq("id", dispute_id)
      .select("id")
      .maybeSingle();
    if (updateErr) throw updateErr;
    if (!updated) {
      return jsonError("Dispute not found", 404);
    }

    return new Response(JSON.stringify({ resolved: true }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("resolve-dispute error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
