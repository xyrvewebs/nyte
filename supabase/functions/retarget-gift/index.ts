import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { notifyRecipient } from "../_shared/notifications.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { gift_id, recipient_name, recipient_contact } = await req.json();
    if (typeof gift_id !== "string") {
      return jsonError("gift_id is required", 400);
    }
    if (typeof recipient_name !== "string" || recipient_name.trim().length === 0) {
      return jsonError("recipient_name is required", 400);
    }
    if (typeof recipient_contact !== "string" || recipient_contact.trim().length < 3) {
      return jsonError("recipient_contact is required", 400);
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
    const { data: gift, error: giftErr } = await admin
      .from("gifts")
      .select("id, status, organizer_id, occasion, balance, balance_currency")
      .eq("id", gift_id)
      .single();
    if (giftErr || !gift) {
      return jsonError("Gift not found", 404);
    }
    if (gift.organizer_id !== user.id) {
      return jsonError("Not authorized to re-target this gift", 403);
    }
    if (gift.status !== "declined") {
      return jsonError("Only a declined gift can be re-targeted", 400);
    }

    const { data: retargeted, error: updateErr } = await admin
      .from("gifts")
      .update({
        recipient_name,
        recipient_contact,
        recipient_id: null,
        status: "active",
        activated_at: new Date().toISOString(),
        notified_at: null,
      })
      .eq("id", gift_id)
      .eq("status", "declined")
      .select("id")
      .maybeSingle();
    if (updateErr) throw updateErr;
    if (!retargeted) {
      return jsonError("This gift was already re-targeted or is no longer declined", 409);
    }

    // The DB change above is the part that matters and has already
    // succeeded — a notification failure here must not look like the
    // whole request failed, so it's reported in the response instead of
    // thrown. The organizer can see notified:false and try again.
    let notified = false;
    try {
      await notifyRecipient({
        id: gift.id,
        recipient_name,
        recipient_contact,
        occasion: gift.occasion,
        balance: gift.balance,
        balance_currency: gift.balance_currency,
      });
      await admin.from("gifts").update({ notified_at: new Date().toISOString() }).eq("id", gift_id);
      notified = true;
    } catch (notifyErr) {
      console.error(`Failed to notify recipient for retargeted gift ${gift_id}:`, notifyErr);
    }

    return new Response(JSON.stringify({ retargeted: true, notified }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("retarget-gift error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
