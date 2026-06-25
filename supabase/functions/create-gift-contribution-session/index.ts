import { getStripeClient } from "../_shared/stripe.ts";
import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { corsHeaders } from "../_shared/cors.ts";

const stripe = getStripeClient();
const NOT_CONTRIBUTABLE = ["redeemed", "expired", "canceled", "refunded"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: corsHeaders });
  }

  try {
    const { gift_id, amount, contributor_name, note } = await req.json();

    if (typeof gift_id !== "string") {
      return jsonError("gift_id is required", 400);
    }
    if (typeof amount !== "number" || amount <= 0) {
      return jsonError("amount must be a positive number", 400);
    }

    const admin = getSupabaseAdmin();

    // Unauthenticated by design (guest contributions) — rate-limit per
    // gift_id so this can't be hammered to spam Stripe Checkout Session
    // creation. Mirrors check_rate_limit usage in app.redeem/accrue_nytecoin.
    const { data: withinLimit, error: rateLimitErr } = await admin.rpc("check_rate_limit", {
      p_bucket_key: `gift-contribution-session:${gift_id}`,
      p_max_events: 20,
      p_window: "5 minutes",
    });
    if (rateLimitErr) throw rateLimitErr;
    if (!withinLimit) {
      return jsonError("Too many attempts for this gift, try again shortly", 429);
    }

    const { data: gift, error: giftErr } = await admin
      .from("gifts")
      .select("id, occasion, status, balance_currency")
      .eq("id", gift_id)
      .single();
    if (giftErr || !gift) {
      return jsonError("Gift not found", 404);
    }
    if (NOT_CONTRIBUTABLE.includes(gift.status)) {
      return jsonError(`Gift is no longer accepting contributions (status: ${gift.status})`, 400);
    }

    // Optional: resolve a contributor if the request carried a session.
    // Guests (no Authorization header, or an invalid/expired one) fall
    // through to an anonymous contribution — contributor_id stays null.
    let contributorId: string | null = null;
    const authHeader = req.headers.get("Authorization");
    if (authHeader) {
      const requestClient = getSupabaseForRequest(req);
      const { data } = await requestClient.auth.getUser();
      if (data?.user) contributorId = data.user.id;
    }

    const webAppUrl = Deno.env.get("WEB_APP_URL") ?? "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: gift.balance_currency.toLowerCase(),
            product_data: {
              name: gift.occasion ? `Contribution — ${gift.occasion}` : "Gift contribution",
            },
            unit_amount: Math.round(amount * 100),
          },
          quantity: 1,
        },
      ],
      metadata: {
        gift_id,
        contributor_id: contributorId ?? "",
        note: note ?? "",
        contributor_name: contributor_name ?? "",
      },
      success_url: `${webAppUrl}/g/${gift_id}?contributed=success`,
      cancel_url: `${webAppUrl}/g/${gift_id}?contributed=canceled`,
    });

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("create-gift-contribution-session error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
