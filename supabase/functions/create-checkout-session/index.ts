import { getStripeClient, getPriceId, type Tier, type BillingInterval } from "../_shared/stripe.ts";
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
    const { data: profile, error: profileErr } = await admin
      .from("users")
      .select("email")
      .eq("id", user.id)
      .single();
    if (profileErr) throw profileErr;

    // Reuse an existing Stripe customer for this user if one already exists
    // on a prior subscription row, otherwise let Checkout create one.
    const { data: existingSub } = await admin
      .from("subscriptions")
      .select("stripe_customer_id")
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle();

    const priceId = getPriceId(tier as Tier, interval as BillingInterval);

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      client_reference_id: user.id,
      customer: existingSub?.stripe_customer_id ?? undefined,
      customer_email: existingSub?.stripe_customer_id ? undefined : (profile?.email ?? user.email ?? undefined),
      subscription_data: {
        metadata: { user_id: user.id },
      },
      success_url: `${Deno.env.get("WEB_APP_URL") ?? "http://localhost:3000"}/account?checkout=success`,
      cancel_url: `${Deno.env.get("WEB_APP_URL") ?? "http://localhost:3000"}/account?checkout=canceled`,
    });

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("create-checkout-session error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
