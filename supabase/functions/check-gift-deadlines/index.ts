import { getStripeClient } from "../_shared/stripe.ts";
import { getSupabaseAdmin } from "../_shared/supabaseAdmin.ts";
import { notifyRecipient } from "../_shared/notifications.ts";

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
  const nowIso = new Date().toISOString();

  const { data: dueGifts, error: dueErr } = await admin
    .from("gifts")
    .select(
      "id, status, balance, target_amount, deadline_behavior, recipient_name, recipient_contact, occasion, balance_currency"
    )
    .lte("deadline", nowIso)
    // 'funded' is included as a defensive fallback: if stripe-webhook's
    // activation update ever fails to land for a fully-funded gift (e.g. a
    // transient DB error that didn't get retried), this sweep can still
    // pick it up and activate it instead of leaving it stuck forever.
    .in("status", ["draft", "funding", "funded"]);
  if (dueErr) throw dueErr;

  const results: Record<string, string> = {};

  for (const gift of dueGifts ?? []) {
    try {
      if (gift.balance <= 0) {
        await admin.from("gifts").update({ status: "expired" }).eq("id", gift.id).eq("status", gift.status);
        results[gift.id] = "expired";
        continue;
      }

      if (gift.balance >= gift.target_amount || gift.deadline_behavior === "activate_partial") {
        const { data: activated } = await admin
          .from("gifts")
          .update({ status: "active", activated_at: nowIso })
          .eq("id", gift.id)
          .eq("status", gift.status)
          .select("id")
          .maybeSingle();

        if (activated && gift.recipient_contact) {
          try {
            await notifyRecipient(gift as Parameters<typeof notifyRecipient>[0]);
            await admin.from("gifts").update({ notified_at: nowIso }).eq("id", gift.id);
          } catch (notifyErr) {
            console.error(`Failed to notify recipient for gift ${gift.id}:`, notifyErr);
          }
        }
        results[gift.id] = activated ? "activated" : "already_processed";
        continue;
      }

      // require_full and short of target: refund every contribution.
      const { data: contributions, error: contribErr } = await admin
        .from("contributions")
        .select("id, gift_id, processor_ref, fiat_amount, status")
        .eq("gift_id", gift.id)
        .neq("status", "refunded");
      if (contribErr) throw contribErr;

      for (const contribution of contributions ?? []) {
        // Idempotency key keeps a retry safe if record_refund below fails
        // after Stripe's refund already succeeded (transient DB error) —
        // without it, the next sweep would call refunds.create again on
        // an already-refunded charge, Stripe would reject it, and this
        // gift would be stuck retrying forever instead of ever reaching
        // 'refunded' status.
        const refund = await stripe.refunds.create(
          { payment_intent: contribution.processor_ref },
          { idempotencyKey: `refund:${contribution.id}` }
        );
        const { error: refundErr } = await admin.schema("app").rpc("record_refund", {
          p_gift_id: gift.id,
          p_contribution_id: contribution.id,
          p_processor_ref: refund.id,
        });
        if (refundErr) throw refundErr;
      }

      await admin.from("gifts").update({ status: "refunded" }).eq("id", gift.id).eq("status", gift.status);
      results[gift.id] = "refunded";
    } catch (err) {
      console.error(`check-gift-deadlines: gift ${gift.id} failed:`, err);
      results[gift.id] = "error";
    }
  }

  return new Response(JSON.stringify({ processed: results }), {
    headers: { "Content-Type": "application/json" },
  });
});
