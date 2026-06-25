import { getStripeClient } from "../_shared/stripe.ts";
import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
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
    const requestClient = getSupabaseForRequest(req);
    const {
      data: { user },
      error: userErr,
    } = await requestClient.auth.getUser();
    if (userErr || !user) {
      return jsonError("Not authenticated", 401);
    }

    const admin = getSupabaseAdmin();
    const { data: existingSub, error: subErr } = await admin
      .from("subscriptions")
      .select("stripe_customer_id")
      .eq("user_id", user.id)
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (subErr) throw subErr;

    if (!existingSub) {
      return jsonError("No billing account yet", 400);
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: existingSub.stripe_customer_id,
      return_url: `${Deno.env.get("WEB_APP_URL") ?? "http://localhost:3000"}/account`,
    });

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("billing-portal-session error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
