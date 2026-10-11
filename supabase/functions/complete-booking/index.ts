import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { resolveCallerVendorId } from "../_shared/vendorAuth.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { booking_id, final_amount } = await req.json();
    if (typeof booking_id !== "string") {
      return jsonError("booking_id is required", 400);
    }
    if (typeof final_amount !== "number" || final_amount <= 0) {
      return jsonError("final_amount must be a positive number", 400);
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
    const vendorId = await resolveCallerVendorId(admin, user.id);
    if (!vendorId) {
      return jsonError("Not authorized — no vendor profile or staff access found", 403);
    }

    const { data: booking, error: bookingErr } = await admin
      .from("bookings")
      .select("id, user_id, vendor_id, status")
      .eq("id", booking_id)
      .maybeSingle();
    if (bookingErr) throw bookingErr;
    if (!booking || booking.vendor_id !== vendorId) {
      return jsonError("Booking not found", 404);
    }
    if (booking.status === "completed") {
      return jsonError("Booking already completed", 400);
    }
    if (booking.status === "canceled" || booking.status === "no_show") {
      return jsonError(`Booking is ${booking.status} and cannot be completed`, 400);
    }

    let nytecoinEarned = 0;
    try {
      const { data: entry, error: accrueErr } = await admin
        .schema("app")
        .rpc("accrue_nytecoin", {
          p_user_id: booking.user_id,
          p_base_amount: final_amount,
          p_source_ref: `booking:${booking.id}`,
        })
        .single<{ amount: number }>();
      if (accrueErr) throw accrueErr;
      nytecoinEarned = entry?.amount ?? 0;
    } catch (accrueErr) {
      // A booker with no active paid tier (or none at all) has no
      // multiplier to look up — that must not block marking the booking
      // completed, NYTECoin is a bonus on top, not a gate.
      const message = accrueErr instanceof Error ? accrueErr.message : String(accrueErr);
      if (!message.includes("No NYTECoin multiplier found")) throw accrueErr;
    }

    const { error: updateErr } = await admin
      .from("bookings")
      .update({ status: "completed", final_amount, nytecoin_earned: nytecoinEarned })
      .eq("id", booking.id);
    if (updateErr) throw updateErr;

    return new Response(JSON.stringify({ completed: true, nytecoin_earned: nytecoinEarned }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("complete-booking error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
