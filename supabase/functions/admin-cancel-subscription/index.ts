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
    const { user_id } = await req.json();
    if (typeof user_id !== "string") {
      return jsonError("user_id is required", 400);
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

    const { data: currentSub, error: subErr } = await admin
      .from("subscriptions")
      .select("*")
      .eq("user_id", user_id)
      .in("status", ["active", "trialing"])
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (subErr) throw subErr;
    if (!currentSub) {
      return jsonError("This member has no active subscription to cancel", 400);
    }

    // Same Stripe call self-service cancel-subscription makes — the
    // subscriptions row itself is updated later by the webhook, same as
    // every other subscription mutation in this codebase.
    const updated = await stripe.subscriptions.update(currentSub.stripe_sub_id, {
      cancel_at_period_end: true,
    });

    return new Response(
      JSON.stringify({
        subscription_id: currentSub.stripe_sub_id,
        cancel_at_period_end: updated.cancel_at_period_end,
      }),
      { headers: { ...internalCorsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("admin-cancel-subscription error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
