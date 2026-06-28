import { getStripeClient } from "../_shared/stripe.ts";
import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

const stripe = getStripeClient();

/**
 * Creates a test-mode Stripe Express connected account for the caller's
 * own vendor row and stores the account id. Always operates on "my
 * vendor" (resolved from owner_id = auth.uid()), never a client-supplied
 * vendor_id — there is no parameter to spoof. Escrow/payout settlement
 * logic itself ships in a later phase; this only stands up the account.
 */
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
    const { data: vendor, error: vendorErr } = await admin
      .from("vendors")
      .select("id, name, currency, stripe_account_id")
      .eq("owner_id", user.id)
      .single();
    if (vendorErr || !vendor) {
      return jsonError("No vendor profile found", 404);
    }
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
      .eq("id", vendor.id);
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
