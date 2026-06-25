/**
 * One-time, idempotent setup of the 4 NYTE membership tiers as Stripe
 * Billing Products, each with a monthly and an annual recurring Price.
 * Run with: pnpm stripe:setup
 *
 * Requires STRIPE_SECRET_KEY in the root .env (test mode key, sk_test_...).
 * Writes the resulting Price IDs into supabase/functions/.env so the
 * create-checkout-session and stripe-webhook Edge Functions can read them.
 */
import "dotenv/config";
import Stripe from "stripe";
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const TIERS = [
  { tier: "silver", name: "Silver", monthly: 999, annual: 9900 },
  { tier: "gold", name: "Gold", monthly: 2499, annual: 24900 },
  { tier: "platinum", name: "Platinum", monthly: 5999, annual: 59900 },
  { tier: "diamond", name: "Diamond", monthly: 19999, annual: 199900 },
] as const;

async function main() {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY is not set. Add it to your root .env file.");
  }
  if (!secretKey.startsWith("sk_test_")) {
    throw new Error("Refusing to run against a non-test-mode Stripe key.");
  }

  const stripe = new Stripe(secretKey, { apiVersion: "2024-06-20" });
  const priceIdsByEnvKey: Record<string, string> = {};

  for (const { tier, name, monthly, annual } of TIERS) {
    const product = await findOrCreateProduct(stripe, tier, name);

    const monthlyPrice = await findOrCreatePrice(stripe, product.id, tier, "monthly", monthly);
    const annualPrice = await findOrCreatePrice(stripe, product.id, tier, "annual", annual);

    priceIdsByEnvKey[`STRIPE_PRICE_${tier.toUpperCase()}_MONTHLY`] = monthlyPrice.id;
    priceIdsByEnvKey[`STRIPE_PRICE_${tier.toUpperCase()}_ANNUAL`] = annualPrice.id;

    console.log(`${name}: monthly=${monthlyPrice.id} annual=${annualPrice.id}`);
  }

  writeEnvFile(priceIdsByEnvKey);
  console.log("\nDone. Price IDs written to supabase/functions/.env");
}

async function findOrCreateProduct(stripe: Stripe, tier: string, name: string) {
  const existing = await stripe.products.search({
    query: `metadata['tier']:'${tier}' AND active:'true'`,
  });
  if (existing.data[0]) return existing.data[0];

  return stripe.products.create({
    name: `NYTE ${name}`,
    metadata: { tier },
  });
}

async function findOrCreatePrice(
  stripe: Stripe,
  productId: string,
  tier: string,
  interval: "monthly" | "annual",
  unitAmountCents: number
) {
  const prices = await stripe.prices.list({ product: productId, active: true, limit: 100 });
  const recurringInterval = interval === "monthly" ? "month" : "year";
  const existing = prices.data.find(
    (p) =>
      p.recurring?.interval === recurringInterval &&
      p.unit_amount === unitAmountCents &&
      p.currency === "usd"
  );
  if (existing) return existing;

  return stripe.prices.create({
    product: productId,
    currency: "usd",
    unit_amount: unitAmountCents,
    recurring: { interval: recurringInterval },
    metadata: { tier, interval },
  });
}

function writeEnvFile(vars: Record<string, string>) {
  const path = resolve(process.cwd(), "supabase/functions/.env");
  const existing = existsSync(path) ? readFileSync(path, "utf-8") : "";
  const lines = existing.split("\n").filter((line) => line.trim().length > 0);
  const existingKeys = new Set(lines.map((line) => line.split("=")[0]));

  for (const [key, value] of Object.entries(vars)) {
    const newLine = `${key}=${value}`;
    const idx = lines.findIndex((line) => line.startsWith(`${key}=`));
    if (idx >= 0) {
      lines[idx] = newLine;
    } else {
      lines.push(newLine);
    }
    existingKeys.add(key);
  }

  writeFileSync(path, lines.join("\n") + "\n", "utf-8");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
