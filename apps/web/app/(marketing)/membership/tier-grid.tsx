"use client";

import { useState } from "react";
import type { Tier, BillingInterval, Database } from "@nyte/shared";
import { TIERS, BILLING_INTERVALS } from "@nyte/shared";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TIER_TEXT_CLASS, TIER_HOVER_GLOW_CLASS } from "@/components/ui/tier";

type Entitlement = Database["public"]["Tables"]["tier_entitlements"]["Row"];

const PRICING: Record<Tier, Record<BillingInterval, number>> = {
  silver: { monthly: 9.99, annual: 99 },
  gold: { monthly: 24.99, annual: 249 },
  platinum: { monthly: 59.99, annual: 599 },
  diamond: { monthly: 199.99, annual: 1999 },
};

const INHERITS_FROM: Record<Tier, Tier | null> = {
  silver: null,
  gold: "silver",
  platinum: "gold",
  diamond: "platinum",
};

const PRICE_SCALE: Record<Tier, string> = {
  silver: "text-2xl",
  gold: "text-3xl",
  platinum: "text-4xl",
  diamond: "text-5xl",
};

const PADDING_SCALE: Record<Tier, string> = {
  silver: "p-5",
  gold: "p-6",
  platinum: "p-7",
  diamond: "p-8",
};

function headline(tier: Tier, valueByKey: Map<string, unknown>): string {
  const multiplier = valueByKey.get("nytecoin_multiplier");
  const concierge = valueByKey.get("concierge_access");
  const base = multiplier ? `${multiplier}x NYTECoin on every night out` : "Earn NYTECoin on every booking";
  return concierge ? `${base}, concierge on call` : base;
}

function finePrint(valueByKey: Map<string, unknown>): string {
  const parts: string[] = [];
  const discount = valueByKey.get("discount_pct");
  if (discount) parts.push(`${discount}% off partner venues`);
  const priority = valueByKey.get("reservation_priority");
  if (typeof priority === "string") {
    parts.push(`${priority[0].toUpperCase()}${priority.slice(1)} reservation priority`);
  }
  return parts.join(" · ");
}

export function TierGrid({
  entitlements,
  isAuthenticated,
}: {
  entitlements: Entitlement[];
  isAuthenticated: boolean;
}) {
  const [interval, setInterval] = useState<BillingInterval>("monthly");
  const [loadingTier, setLoadingTier] = useState<Tier | null>(null);
  const [error, setError] = useState<string | null>(null);

  const byTier = new Map<Tier, Map<string, unknown>>();
  for (const row of entitlements) {
    if (!byTier.has(row.tier)) byTier.set(row.tier, new Map());
    byTier.get(row.tier)!.set(row.feature_key, row.value);
  }

  async function startCheckout(tier: Tier) {
    setError(null);
    setLoadingTier(tier);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier, interval }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Checkout failed");
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
      setLoadingTier(null);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-center gap-3">
        {BILLING_INTERVALS.map((opt) => (
          <button
            key={opt}
            onClick={() => setInterval(opt)}
            className={`rounded-full px-5 py-2 text-sm font-medium capitalize transition-colors ${
              interval === opt
                ? "bg-nyte-gold text-black"
                : "border border-nyte-border text-nyte-muted hover:text-nyte-offwhite"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
      {interval === "annual" && (
        <p className="mt-3 text-center text-xs uppercase tracking-wider text-nyte-gold">
          2 months free vs. monthly
        </p>
      )}

      {error && <p className="mt-6 text-center text-sm text-red-400">{error}</p>}

      <div className="mt-14 flex flex-col gap-4 sm:flex-row sm:items-end">
        {TIERS.map((tier) => {
          const inheritsFrom = INHERITS_FROM[tier];
          const valueByKey = byTier.get(tier) ?? new Map();
          const price = PRICING[tier][interval];
          const isDiamond = tier === "diamond";

          return (
            <Card
              key={tier}
              tone={isDiamond ? "notice" : "default"}
              interactive
              className={`flex flex-1 flex-col text-left ${TIER_HOVER_GLOW_CLASS[tier]} ${PADDING_SCALE[tier]}`}
            >
              {inheritsFrom && (
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-nyte-muted">
                  {inheritsFrom} +
                </p>
              )}
              <p className={`mt-2 font-display capitalize ${TIER_TEXT_CLASS[tier]} ${
                tier === "silver" ? "text-lg" : "text-xl"
              }`}>
                {tier}
              </p>

              <p className={`mt-3 font-display text-nyte-offwhite ${PRICE_SCALE[tier]}`}>
                ${price}
                <span className="text-sm font-sans text-nyte-muted">
                  /{interval === "monthly" ? "mo" : "yr"}
                </span>
              </p>

              <p className="mt-4 text-sm leading-relaxed text-nyte-offwhite">
                {headline(tier, valueByKey)}
              </p>
              <p className="mt-2 text-xs text-nyte-muted">{finePrint(valueByKey)}</p>

              <div className="mt-6">
                {isAuthenticated ? (
                  <button
                    onClick={() => startCheckout(tier)}
                    disabled={loadingTier !== null}
                    className={
                      isDiamond
                        ? "inline-flex items-center justify-center rounded-full bg-nyte-gold px-6 py-3 text-sm font-medium text-black transition-colors hover:bg-nyte-gold-soft disabled:opacity-50"
                        : "inline-flex items-center justify-center rounded-full border border-nyte-border px-6 py-3 text-sm font-medium text-nyte-offwhite transition-colors hover:border-nyte-gold hover:text-nyte-gold disabled:opacity-50"
                    }
                  >
                    {loadingTier === tier ? "Redirecting..." : `Choose ${tier}`}
                  </button>
                ) : (
                  <Button href="/sign-up" variant={isDiamond ? "primary" : "ghost"}>
                    Choose {tier}
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
