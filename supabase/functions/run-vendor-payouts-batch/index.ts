import { getStripeClient } from "../_shared/stripe.ts";
import { getSupabaseAdmin } from "../_shared/supabaseAdmin.ts";
import { runVendorSettlement } from "../_shared/settlement.ts";

const stripe = getStripeClient();

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const cronSecret = Deno.env.get("CRON_SECRET");
  if (!cronSecret || req.headers.get("x-cron-secret") !== cronSecret) {
    return new Response("Unauthorized", { status: 401 });
  }

  const admin = getSupabaseAdmin();
  // Monday-only check for weekly vendors — a fixed day keeps the cadence
  // predictable rather than tracking "days since last payout" per vendor.
  const isMonday = new Date().getUTCDay() === 1;

  const { data: vendors, error: vendorsErr } = await admin
    .from("vendors")
    .select("id, stripe_account_id, currency, payout_schedule")
    .not("stripe_account_id", "is", null)
    .in("payout_schedule", ["daily", "weekly"]);
  if (vendorsErr) throw vendorsErr;

  const due = (vendors ?? []).filter((v) => v.payout_schedule === "daily" || isMonday);

  const results: Record<string, unknown> = {};
  for (const vendor of due) {
    try {
      results[vendor.id] = await runVendorSettlement(admin, stripe, vendor);
    } catch (err) {
      console.error(`run-vendor-payouts-batch: vendor ${vendor.id} failed:`, err);
      results[vendor.id] = "error";
    }
  }

  return new Response(JSON.stringify({ processed: results }), {
    headers: { "Content-Type": "application/json" },
  });
});
