import { getStripeClient, getTierForPriceId, getIntervalForPriceId } from "../_shared/stripe.ts";
import { getSupabaseAdmin } from "../_shared/supabaseAdmin.ts";
import { notifyRecipient, notifyOrderRecipient } from "../_shared/notifications.ts";

const stripe = getStripeClient();
const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }
  if (!webhookSecret) {
    return new Response("STRIPE_WEBHOOK_SECRET not configured", { status: 500 });
  }

  const signature = req.headers.get("stripe-signature");
  const body = await req.text();

  let event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, signature ?? "", webhookSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return new Response(`Webhook signature verification failed`, { status: 400 });
  }

  const supabase = getSupabaseAdmin();

  const { error: dedupeError } = await supabase
    .from("stripe_webhook_events")
    .insert({ event_id: event.id, type: event.type });

  if (dedupeError) {
    if (dedupeError.code === "23505") {
      return new Response(JSON.stringify({ received: true, duplicate: true }), {
        headers: { "Content-Type": "application/json" },
      });
    }
    console.error("Error recording webhook event:", dedupeError);
    return new Response("Webhook handler error", { status: 500 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as any;

        if (session.mode === "subscription" && session.subscription) {
          const subscription = await stripe.subscriptions.retrieve(
            session.subscription as string
          );
          await upsertSubscription(supabase, subscription, session.client_reference_id);
          break;
        }

        if (session.mode === "payment" && session.metadata?.gift_id) {
          await recordGiftContribution(supabase, session);
          break;
        }

        if (session.mode === "payment" && session.metadata?.order_id) {
          await recordOrderPayment(supabase, session);
          break;
        }

        break;
      }

      case "customer.subscription.updated":
      case "customer.subscription.created": {
        const subscription = event.data.object as any;
        await upsertSubscription(supabase, subscription, null);
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as any;
        const { error } = await supabase
          .from("subscriptions")
          .update({ status: "canceled", canceled_at: new Date().toISOString() })
          .eq("stripe_sub_id", subscription.id);
        if (error) throw error;

        await clearTierIfNoActiveSubscription(supabase, subscription.id);
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as any;
        if (!invoice.subscription) break;
        const { error } = await supabase
          .from("subscriptions")
          .update({ status: "past_due" })
          .eq("stripe_sub_id", invoice.subscription);
        if (error) throw error;
        break;
      }

      default:
        // Unhandled event types are ignored — Phase 0 only needs the
        // lifecycle events above to keep `subscriptions` in sync.
        break;
    }
  } catch (err) {
    console.error("Error handling webhook event:", err);
    return new Response("Webhook handler error", { status: 500 });
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { "Content-Type": "application/json" },
  });
});

async function upsertSubscription(
  supabase: ReturnType<typeof getSupabaseAdmin>,
  subscription: any,
  fallbackUserId: string | null
) {
  const priceId = subscription.items?.data?.[0]?.price?.id as string | undefined;
  if (!priceId) throw new Error(`Subscription ${subscription.id} has no price item`);

  const tier = getTierForPriceId(priceId);
  const interval = getIntervalForPriceId(priceId);
  if (!tier || !interval) {
    throw new Error(`No tier/interval mapping for price ${priceId}`);
  }

  const userId = fallbackUserId ?? subscription.metadata?.user_id;
  if (!userId) {
    throw new Error(`Subscription ${subscription.id} has no associated user_id`);
  }

  const { error: subError } = await supabase.from("subscriptions").upsert(
    {
      user_id: userId,
      tier,
      interval,
      status: subscription.status,
      stripe_customer_id: subscription.customer,
      stripe_sub_id: subscription.id,
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      canceled_at: subscription.canceled_at
        ? new Date(subscription.canceled_at * 1000).toISOString()
        : null,
      cancel_at_period_end: subscription.cancel_at_period_end,
    },
    { onConflict: "stripe_sub_id" }
  );
  if (subError) throw subError;

  if (subscription.status === "active" || subscription.status === "trialing") {
    const { error: userError } = await supabase
      .from("users")
      .update({ current_tier: tier })
      .eq("id", userId);
    if (userError) throw userError;
  }
}

async function recordGiftContribution(
  supabase: ReturnType<typeof getSupabaseAdmin>,
  session: any
) {
  const giftId = session.metadata.gift_id as string;
  const contributorId = (session.metadata.contributor_id as string) || null;
  const note = (session.metadata.note as string) || null;
  const processorRef = (session.payment_intent as string) ?? session.id;

  const { error } = await supabase.schema("app").rpc("record_contribution", {
    p_gift_id: giftId,
    p_contributor_id: contributorId,
    p_fiat_amount: session.amount_total / 100,
    p_source_currency: (session.currency as string).toUpperCase(),
    p_source_method: "card",
    p_processor_ref: processorRef,
    p_note: note,
  });
  if (error) throw error;

  // record_contribution flips status to 'funded' once balance hits target.
  // Activate + notify right here — Postgres functions can't make the
  // outbound HTTP call to Resend/Twilio themselves (no pg_net), so this
  // has to happen in the Deno handler, not the SQL function.
  const { data: gift, error: giftErr } = await supabase
    .from("gifts")
    .select("id, status, recipient_name, recipient_contact, occasion, balance, balance_currency")
    .eq("id", giftId)
    .single();
  if (giftErr) throw giftErr;

  if (gift.status === "funded") {
    // .select() so we can tell whether *this* call actually won the race —
    // a concurrent check-gift-deadlines sweep could be activating the same
    // gift at the same instant; only the call that actually flips the row
    // should send the notification, otherwise the recipient gets emailed/
    // texted twice.
    const { data: activated, error: activateErr } = await supabase
      .from("gifts")
      .update({ status: "active", activated_at: new Date().toISOString() })
      .eq("id", giftId)
      .eq("status", "funded")
      .select("id")
      .maybeSingle();
    if (activateErr) throw activateErr;

    if (activated && gift.recipient_contact) {
      // A notification failure must not fail the whole webhook — Stripe
      // would retry indefinitely, and the retry can never re-attempt the
      // notification anyway since gift.status is no longer 'funded' by
      // then. notified_at staying null is how this failure stays visible.
      try {
        await notifyRecipient(gift as Parameters<typeof notifyRecipient>[0]);
        await supabase.from("gifts").update({ notified_at: new Date().toISOString() }).eq("id", giftId);
      } catch (notifyErr) {
        console.error(`Failed to notify recipient for gift ${giftId}:`, notifyErr);
      }
    }
  }
}

async function recordOrderPayment(supabase: ReturnType<typeof getSupabaseAdmin>, session: any) {
  const orderId = session.metadata.order_id as string;
  const processorRef = (session.payment_intent as string) ?? session.id;

  // Status-guarded update, same idempotent-retry shape as the gift
  // activation update above — a Stripe webhook retry re-running this
  // finds status already 'paid' and the .eq("status", "pending") guard
  // makes it a no-op instead of double-processing.
  const { data: updated, error: updateErr } = await supabase
    .from("orders")
    .update({ status: "paid", processor_ref: processorRef, paid_at: new Date().toISOString() })
    .eq("id", orderId)
    .eq("status", "pending")
    .select("id, is_gift, recipient_name, recipient_contact, vendor_id")
    .maybeSingle();
  if (updateErr) throw updateErr;
  if (!updated) return;

  if (updated.is_gift && updated.recipient_contact) {
    const { data: vendor } = await supabase
      .from("vendors")
      .select("name")
      .eq("id", updated.vendor_id)
      .single();
    try {
      await notifyOrderRecipient({
        id: updated.id,
        recipient_name: updated.recipient_name,
        recipient_contact: updated.recipient_contact,
        vendor_name: vendor?.name ?? "a NYTE partner",
      });
    } catch (notifyErr) {
      console.error(`Failed to notify recipient for order ${orderId}:`, notifyErr);
    }
  }
}

async function clearTierIfNoActiveSubscription(
  supabase: ReturnType<typeof getSupabaseAdmin>,
  stripeSubId: string
) {
  const { data: sub } = await supabase
    .from("subscriptions")
    .select("user_id")
    .eq("stripe_sub_id", stripeSubId)
    .single();
  if (!sub) return;

  const { data: stillActive } = await supabase
    .from("subscriptions")
    .select("id")
    .eq("user_id", sub.user_id)
    .in("status", ["active", "trialing"])
    .limit(1);

  if (!stillActive || stillActive.length === 0) {
    await supabase.from("users").update({ current_tier: null }).eq("id", sub.user_id);
  }
}
