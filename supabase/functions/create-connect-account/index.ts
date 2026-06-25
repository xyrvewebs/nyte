import { getStripeClient } from "../_shared/stripe.ts";
import { getSupabaseAdmin } from "../_shared/supabaseAdmin.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

const stripe = getStripeClient();

/**
 * Phase 0 stub: creates a test-mode Stripe Express connected account for a
 * vendor row and stores the account id. Not exposed in any UI — call
 * manually (e.g. via curl or an admin script) to stand up the Connect
 * sandbox shape. Escrow/payout logic is built in Phase 1/2.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { vendor_id } = await req.json();
    if (!vendor_id) {
      return jsonError("vendor_id is required", 400);
    }

    const admin = getSupabaseAdmin();
    const { data: vendor, error: vendorErr } = await admin
      .from("vendors")
      .select("id, name, currency, stripe_account_id")
      .eq("id", vendor_id)
      .single();
    if (vendorErr) throw vendorErr;
    if (vendor.stripe_account_id) {
      return new Response(
        JSON.stringify({ account_id: vendor.stripe_account_id, already_existed: true }),
        { headers: { ...internalCorsHeaders, "Content-Type": "application/json" } }
      );
    }

    const account = await stripe.accounts.create({
      type: "express",
      business_type: "company",
      company: { name: vendor.name },
      default_currency: vendor.currency?.toLowerCase() ?? "usd",
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
    });

    const { error: updateErr } = await admin
      .from("vendors")
      .update({ stripe_account_id: account.id, payout_method: "stripe_connect" })
      .eq("id", vendor_id);
    if (updateErr) throw updateErr;

    return new Response(JSON.stringify({ account_id: account.id, already_existed: false }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("create-connect-account error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
