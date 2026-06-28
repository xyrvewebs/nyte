import type Stripe from "npm:stripe@^16.0.0";
import type { getSupabaseAdmin } from "./supabaseAdmin.ts";

type Vendor = {
  id: string;
  stripe_account_id: string | null;
  currency: string;
};

/**
 * Batches every unsettled redemption for a vendor into one payouts row
 * (app.create_vendor_payout) and transfers it out via Stripe Connect.
 * Shared by the manual "run payout now" Edge Function and the cron batch
 * sweep so the actual money-moving logic lives in exactly one place.
 */
export async function runVendorSettlement(
  admin: ReturnType<typeof getSupabaseAdmin>,
  stripe: Stripe,
  vendor: Vendor
) {
  if (!vendor.stripe_account_id) {
    return { skipped: "not_connected" as const };
  }

  const { data: payout, error: payoutErr } = await admin
    .schema("app")
    .rpc("create_vendor_payout", { p_vendor_id: vendor.id })
    .single();
  if (payoutErr) throw payoutErr;
  // Same non-SETOF caveat as get_active_vendor_offer: a SQL NULL return
  // (nothing to settle) comes back as a single all-null row, not an
  // absent one — check a real column, not object truthiness.
  if (!payout?.id) {
    return { skipped: "nothing_due" as const };
  }

  try {
    const transfer = await stripe.transfers.create(
      {
        amount: Math.round(payout.amount * 100),
        currency: vendor.currency.toLowerCase(),
        destination: vendor.stripe_account_id,
      },
      { idempotencyKey: `payout:${payout.id}` }
    );

    const { error: updateErr } = await admin
      .from("payouts")
      .update({ processor_ref: transfer.id, status: "in_transit" })
      .eq("id", payout.id);
    if (updateErr) throw updateErr;

    return { payout_id: payout.id, transfer_id: transfer.id };
  } catch (err) {
    await admin.from("payouts").update({ status: "failed" }).eq("id", payout.id);
    throw err;
  }
}
