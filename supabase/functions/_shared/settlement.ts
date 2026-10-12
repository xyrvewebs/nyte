import type Stripe from "npm:stripe@^16.0.0";
import type { getSupabaseAdmin } from "./supabaseAdmin.ts";

type Vendor = {
  id: string;
  stripe_account_id: string | null;
  currency: string;
};

type Payout = { id: string; amount: number };

async function transferPayout(
  admin: ReturnType<typeof getSupabaseAdmin>,
  stripe: Stripe,
  vendor: Vendor,
  payout: Payout
) {
  try {
    const transfer = await stripe.transfers.create(
      {
        amount: Math.round(payout.amount * 100),
        currency: vendor.currency.toLowerCase(),
        destination: vendor.stripe_account_id!,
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

/**
 * Batches every unsettled redemption for a vendor into one payouts row
 * (app.create_vendor_payout) and transfers it out via Stripe Connect.
 * Shared by the manual "run payout now" Edge Function and the cron batch
 * sweep so the actual money-moving logic lives in exactly one place.
 *
 * Retries any earlier failed payout for this vendor *before* batching new
 * redemptions. create_vendor_payout marks redemptions settled (settled_at,
 * payout_id) in the same call that creates the payout row, before the
 * Stripe transfer is even attempted — if the transfer then fails, those
 * redemptions are excluded from every future "unsettled" batch query.
 * Without this retry-first check they'd be stranded forever (settled in
 * our records, but the vendor never actually paid) the moment a single
 * Stripe call failed.
 */
export async function runVendorSettlement(
  admin: ReturnType<typeof getSupabaseAdmin>,
  stripe: Stripe,
  vendor: Vendor
) {
  if (!vendor.stripe_account_id) {
    return { skipped: "not_connected" as const };
  }

  const { data: failedPayout, error: failedErr } = await admin
    .from("payouts")
    .select("id, amount")
    .eq("vendor_id", vendor.id)
    .eq("status", "failed")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (failedErr) throw failedErr;

  if (failedPayout) {
    return await transferPayout(admin, stripe, vendor, failedPayout);
  }

  const { data: payout, error: payoutErr } = await admin
    .schema("app")
    .rpc("create_vendor_payout", { p_vendor_id: vendor.id })
    .single<Payout>();
  if (payoutErr) throw payoutErr;
  // Same non-SETOF caveat as get_active_vendor_offer: a SQL NULL return
  // (nothing to settle) comes back as a single all-null row, not an
  // absent one — check a real column, not object truthiness.
  if (!payout?.id) {
    return { skipped: "nothing_due" as const };
  }

  return await transferPayout(admin, stripe, vendor, payout);
}
