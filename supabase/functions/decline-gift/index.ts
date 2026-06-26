import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { looksLikePhone } from "../_shared/notifications.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { gift_id } = await req.json();
    if (typeof gift_id !== "string") {
      return jsonError("gift_id is required", 400);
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
      .select("id, status, organizer_id, recipient_id, recipient_contact")
      .eq("id", gift_id)
      .single();
    if (giftErr || !gift) {
      return jsonError("Gift not found", 404);
    }
    if (gift.status !== "active") {
      return jsonError("This gift isn't in a state that can be declined", 400);
    }

    const isOrganizer = gift.organizer_id === user.id;
    const isClaimedRecipient = gift.recipient_id === user.id;

    let isVerifiedIntendedRecipient = false;
    if (!gift.recipient_id && gift.recipient_contact && looksLikePhone(gift.recipient_contact)) {
      const normalize = (phone: string) => phone.replace(/[^\d]/g, "");
      isVerifiedIntendedRecipient = normalize(user.phone ?? "") === normalize(gift.recipient_contact);
    }

    if (!isOrganizer && !isClaimedRecipient && !isVerifiedIntendedRecipient) {
      return jsonError("Not authorized to decline this gift", 403);
    }

    const { error: updateErr } = await admin
      .from("gifts")
      .update({ status: "declined" })
      .eq("id", gift_id)
      .eq("status", "active");
    if (updateErr) throw updateErr;

    return new Response(JSON.stringify({ declined: true }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("decline-gift error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
