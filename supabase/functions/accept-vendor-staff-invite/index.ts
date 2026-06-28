import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

function normalizePhone(phone: string) {
  return phone.replace(/[^\d]/g, "");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { token } = await req.json();
    if (typeof token !== "string") {
      return jsonError("token is required", 400);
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
    const { data: invite, error: inviteErr } = await admin
      .from("vendor_staff_invites")
      .select("id, vendor_id, phone, role, expires_at, accepted_at, revoked_at")
      .eq("token", token)
      .single();
    if (inviteErr || !invite) {
      return jsonError("Invite not found", 404);
    }
    if (invite.accepted_at) {
      return jsonError("This invite has already been accepted", 400);
    }
    if (invite.revoked_at) {
      return jsonError("This invite has been revoked", 400);
    }
    if (new Date(invite.expires_at) <= new Date()) {
      return jsonError("This invite has expired", 400);
    }
    if (normalizePhone(user.phone ?? "") !== normalizePhone(invite.phone)) {
      return jsonError("Your verified phone number doesn't match this invite", 403);
    }

    const { error: staffErr } = await admin
      .from("vendor_staff")
      .upsert(
        { vendor_id: invite.vendor_id, user_id: user.id, role: invite.role },
        { onConflict: "vendor_id,user_id" }
      );
    if (staffErr) throw staffErr;

    const { error: acceptErr } = await admin
      .from("vendor_staff_invites")
      .update({ accepted_at: new Date().toISOString() })
      .eq("id", invite.id)
      .is("accepted_at", null);
    if (acceptErr) throw acceptErr;

    const { error: roleErr } = await admin
      .from("user_roles")
      .upsert({ user_id: user.id, role: "vendor_staff" }, { onConflict: "user_id,role" });
    if (roleErr) throw roleErr;

    return new Response(JSON.stringify({ accepted: true }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("accept-vendor-staff-invite error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
