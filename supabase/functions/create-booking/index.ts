import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";
import { BOOKING_PROVIDERS, NotAvailableError } from "../_shared/bookingProviders.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { vendor_id, type, scheduled_for } = await req.json();
    if (typeof type !== "string" || !BOOKING_PROVIDERS[type]) {
      return jsonError("Invalid booking type", 400);
    }
    if (typeof scheduled_for !== "string" || Number.isNaN(Date.parse(scheduled_for))) {
      return jsonError("scheduled_for must be a valid date", 400);
    }
    if (vendor_id !== undefined && typeof vendor_id !== "string") {
      return jsonError("Invalid vendor_id", 400);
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
    const { data: profile } = await admin
      .from("users")
      .select("current_tier")
      .eq("id", user.id)
      .single();

    const booking = await BOOKING_PROVIDERS[type].createBooking(admin, {
      userId: user.id,
      userTier: profile?.current_tier ?? null,
      vendorId: vendor_id,
      scheduledFor: scheduled_for,
    });

    return new Response(JSON.stringify({ booking }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    if (err instanceof NotAvailableError) {
      return jsonError(err.message, 400, "not_available");
    }
    console.error("create-booking error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number, code?: string) {
  return new Response(JSON.stringify({ error: message, code }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
