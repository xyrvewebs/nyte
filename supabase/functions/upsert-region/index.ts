import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { isAdmin } from "../_shared/adminAuth.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

const SLUG_PATTERN = /^[a-z0-9-]+$/;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { id, name, slug, active } = await req.json();
    if (typeof name !== "string" || name.length < 1) {
      return jsonError("name is required", 400);
    }
    if (typeof slug !== "string" || !SLUG_PATTERN.test(slug)) {
      return jsonError("slug must be lowercase letters, numbers, and hyphens", 400);
    }
    if (typeof active !== "boolean") {
      return jsonError("active must be a boolean", 400);
    }
    if (id !== undefined && typeof id !== "string") {
      return jsonError("Invalid id", 400);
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

    const { data: region, error: upsertErr } = await admin
      .from("regions")
      .upsert(id ? { id, name, slug, active } : { name, slug, active })
      .select()
      .single();
    if (upsertErr) throw upsertErr;

    return new Response(JSON.stringify({ region }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("upsert-region error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
