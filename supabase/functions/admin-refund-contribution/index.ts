import { getStripeClient } from "../_shared/stripe.ts";
import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { isAdmin } from "../_shared/adminAuth.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

const stripe = getStripeClient();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { contribution_id } = await req.json();
    if (typeof contribution_id !== "string") {
      return jsonError("contribution_id is required", 400);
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

    const { data: contribution, error: contribErr } = await admin
      .from("contributions")
      .select("id, gift_id, processor_ref, status")
      .eq("id", contribution_id)
      .maybeSingle();
    if (contribErr) throw contribErr;
    if (!contribution) {
      return jsonError("Contribution not found", 404);
    }
    if (contribution.status === "refunded") {
      return jsonError("This contribution is already refunded", 400);
    }

    // Mirrors check-gift-deadlines' existing refund loop — same Stripe
    // call, same idempotent app.record_refund RPC — just admin-triggered
    // for one contribution instead of a deadline sweep over every
    // contribution on a gift.
    const refund = await stripe.refunds.create(
      { payment_intent: contribution.processor_ref },
      { idempotencyKey: `admin-refund:${contribution.id}` }
    );

    const { error: recordErr } = await admin.schema("app").rpc("record_refund", {
      p_gift_id: contribution.gift_id,
      p_contribution_id: contribution.id,
      p_processor_ref: refund.id,
    });
    if (recordErr) throw recordErr;

    const { data: remaining, error: remainingErr } = await admin
      .from("contributions")
      .select("id")
      .eq("gift_id", contribution.gift_id)
      .neq("status", "refunded");
    if (remainingErr) throw remainingErr;

    if (!remaining || remaining.length === 0) {
      await admin.from("gifts").update({ status: "refunded" }).eq("id", contribution.gift_id);
    }

    return new Response(JSON.stringify({ refunded: true, refund_id: refund.id }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("admin-refund-contribution error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
