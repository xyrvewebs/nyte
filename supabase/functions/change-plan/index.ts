import {
  getStripeClient,
  getPriceId,
  updateSubscriptionItem,
  type Tier,
  type BillingInterval,
} from "../_shared/stripe.ts";
import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

const stripe = getStripeClient();
const TIERS = ["silver", "gold", "platinum", "diamond"];
const INTERVALS = ["monthly", "annual"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { tier, interval } = await req.json();
    if (!TIERS.includes(tier) || !INTERVALS.includes(interval)) {
      return jsonError("Invalid tier or interval", 400);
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
    const { data: currentSub, error: subErr } = await admin
      .from("subscriptions")
      .select("*")
      .eq("user_id", user.id)
      .in("status", ["active", "trialing"])
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (subErr) throw subErr;

    if (!currentSub) {
      return jsonError("No active subscription — use checkout to subscribe first", 400);
    }
    if (currentSub.tier === tier && currentSub.interval === interval) {
      return jsonError("Already on this plan", 400);
    }

    const newPriceId = getPriceId(tier as Tier, interval as BillingInterval);
    const oldPriceId = getPriceId(currentSub.tier as Tier, currentSub.interval as BillingInterval);

    const [oldPrice, newPrice] = await Promise.all([
      stripe.prices.retrieve(oldPriceId),
      stripe.prices.retrieve(newPriceId),
    ]);

    const prorationBehavior =
      (newPrice.unit_amount ?? 0) > (oldPrice.unit_amount ?? 0) ? "always_invoice" : "none";

    const updated = await updateSubscriptionItem(
      stripe,
      currentSub.stripe_sub_id,
      newPriceId,
      prorationBehavior
    );

    return new Response(
      JSON.stringify({ subscription_id: currentSub.stripe_sub_id, status: updated.status }),
      { headers: { ...internalCorsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("change-plan error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
