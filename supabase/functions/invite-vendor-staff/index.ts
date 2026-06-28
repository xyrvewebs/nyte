import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { sendSms } from "../_shared/notifications.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

const INVITE_TTL_DAYS = 7;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { phone } = await req.json();
    if (typeof phone !== "string" || phone.trim().length < 3) {
      return jsonError("phone is required", 400);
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
      .select("id, name")
      .eq("owner_id", user.id)
      .single();
    if (vendorErr || !vendor) {
      return jsonError("No vendor profile found", 404);
    }

    const { data: withinLimit, error: rateLimitErr } = await admin.rpc("check_rate_limit", {
      p_bucket_key: `invite-vendor-staff:${vendor.id}`,
      p_max_events: 10,
      p_window: "1 hour",
    });
    if (rateLimitErr) throw rateLimitErr;
    if (!withinLimit) {
      return jsonError("Too many invites sent recently, try again later", 429);
    }

    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + INVITE_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();

    const { error: insertErr } = await admin.from("vendor_staff_invites").insert({
      vendor_id: vendor.id,
      phone,
      role: "scan_only",
      token,
      invited_by: user.id,
      expires_at: expiresAt,
    });
    if (insertErr) throw insertErr;

    const webAppUrl = Deno.env.get("WEB_APP_URL") ?? "http://localhost:3000";
    const acceptUrl = `${webAppUrl}/vendor/staff/accept/${token}`;

    try {
      await sendSms(
        phone,
        `You've been invited to join ${vendor.name} on NYTE as staff. Accept: ${acceptUrl}`
      );
    } catch (smsErr) {
      // The invite row exists either way — the owner can be told the SMS
      // failed without losing the invite itself; the link still works if
      // shared manually.
      console.error(`Failed to send staff invite SMS for vendor ${vendor.id}:`, smsErr);
      return new Response(JSON.stringify({ invited: true, sms_sent: false }), {
        headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ invited: true, sms_sent: true }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("invite-vendor-staff error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
