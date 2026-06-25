"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Tier, BillingInterval, Database } from "@nyte/shared";
import { TIERS, BILLING_INTERVALS } from "@nyte/shared";
import { Card } from "@/components/ui/card";
import { TIER_TEXT_CLASS } from "@/components/ui/tier";

type Subscription = Database["public"]["Tables"]["subscriptions"]["Row"];

export function PlanPicker({ subscription }: { subscription: Subscription | null }) {
  const router = useRouter();
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hasActiveSub =
    subscription !== null &&
    (subscription.status === "active" || subscription.status === "trialing");

  async function selectPlan(tier: Tier, interval: BillingInterval) {
    const key = `${tier}-${interval}`;
    setLoadingKey(key);
    setError(null);

    try {
      if (hasActiveSub) {
        const res = await fetch("/api/change-plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tier, interval }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Plan change failed");
        router.refresh();
        setLoadingKey(null);
      } else {
        const res = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tier, interval }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Checkout failed");
        window.location.href = data.url;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
      setLoadingKey(null);
    }
  }

  return (
    <Card>
      <h2 className="font-display text-lg text-nyte-offwhite">
        {hasActiveSub ? "Change plan" : "Choose a plan"}
      </h2>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
      <div className="mt-4 space-y-2">
        {TIERS.map((tier) => (
          <div
            key={tier}
            className="flex items-center justify-between rounded-xl border border-nyte-border px-4 py-3"
          >
            <span className={`text-sm font-medium capitalize ${TIER_TEXT_CLASS[tier]}`}>{tier}</span>
            <div className="flex gap-2">
              {BILLING_INTERVALS.map((interval) => {
                const isCurrent =
                  hasActiveSub &&
                  subscription!.tier === tier &&
                  subscription!.interval === interval;
                return (
                  <button
                    key={interval}
                    onClick={() => selectPlan(tier, interval)}
                    disabled={loadingKey !== null || isCurrent}
                    className="rounded-full bg-nyte-gold px-4 py-1.5 text-sm font-medium text-black transition-colors hover:bg-nyte-gold-soft disabled:opacity-50"
                  >
                    {isCurrent
                      ? "Current plan"
                      : loadingKey === `${tier}-${interval}`
                        ? "..."
                        : interval}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
