import Stripe from "npm:stripe@^16.0.0";

export function getStripeClient(): Stripe {
  const secretKey = Deno.env.get("STRIPE_SECRET_KEY");
  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY is not set in supabase/functions/.env");
  }
  return new Stripe(secretKey, {
    apiVersion: "2024-06-20",
    httpClient: Stripe.createFetchHttpClient(),
  });
}

const TIERS = ["silver", "gold", "platinum", "diamond"] as const;
const INTERVALS = ["monthly", "annual"] as const;
export type Tier = (typeof TIERS)[number];
export type BillingInterval = (typeof INTERVALS)[number];

/**
 * Price IDs are written into supabase/functions/.env by scripts/stripe-setup.ts,
 * one env var per tier x interval, e.g. STRIPE_PRICE_GOLD_MONTHLY.
 */
export function getPriceId(tier: Tier, interval: BillingInterval): string {
  const key = `STRIPE_PRICE_${tier.toUpperCase()}_${interval.toUpperCase()}`;
  const priceId = Deno.env.get(key);
  if (!priceId) {
    throw new Error(`${key} is not set. Run \`pnpm stripe:setup\` first.`);
  }
  return priceId;
}

/** Reverse lookup used by the webhook to map a Stripe Price back to a tier. */
export function getTierForPriceId(priceId: string): Tier | null {
  for (const tier of TIERS) {
    for (const interval of INTERVALS) {
      const key = `STRIPE_PRICE_${tier.toUpperCase()}_${interval.toUpperCase()}`;
      if (Deno.env.get(key) === priceId) return tier;
    }
  }
  return null;
}

export function getIntervalForPriceId(priceId: string): BillingInterval | null {
  for (const tier of TIERS) {
    for (const interval of INTERVALS) {
      const key = `STRIPE_PRICE_${tier.toUpperCase()}_${interval.toUpperCase()}`;
      if (Deno.env.get(key) === priceId) return interval;
    }
  }
  return null;
}

/**
 * Swaps the price on a subscription's single line item in place (same
 * stripe_sub_id) rather than creating a second parallel subscription.
 */
export async function updateSubscriptionItem(
  stripe: Stripe,
  subscriptionId: string,
  newPriceId: string,
  prorationBehavior: "create_prorations" | "none" | "always_invoice"
) {
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const itemId = subscription.items.data[0].id;
  return stripe.subscriptions.update(subscriptionId, {
    items: [{ id: itemId, price: newPriceId }],
    proration_behavior: prorationBehavior,
    billing_cycle_anchor: "unchanged",
  });
}
