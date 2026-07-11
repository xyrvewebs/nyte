"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Database } from "@nyte/shared";

type Subscription = Database["public"]["Tables"]["subscriptions"]["Row"];

export function CancelControl({ subscription }: { subscription: Subscription | null }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  if (!subscription) return null;

  async function setCancelAtPeriodEnd(value: boolean) {
    setLoading(true);
    setError(null);
    setConfirming(false);
    try {
      const res = await fetch("/api/cancel-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cancel_at_period_end: value }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Request failed");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  if (subscription.cancel_at_period_end) {
    return (
      <div>
        <button
          onClick={() => setCancelAtPeriodEnd(false)}
          disabled={loading}
          className="cursor-pointer text-sm font-medium text-nyte-gold transition-colors duration-snap hover:underline disabled:opacity-50"
        >
          {loading ? "…" : "Resume membership"}
        </button>
        {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
      </div>
    );
  }

  if (confirming) {
    return (
      <div className="rounded-card border border-red-500/25 bg-red-500/6 p-3">
        <p className="text-xs text-nyte-muted">
          Your membership will stay active until the end of the billing period.
        </p>
        <div className="mt-2.5 flex gap-2">
          <button
            onClick={() => setConfirming(false)}
            disabled={loading}
            className="cursor-pointer rounded-chip border border-nyte-border px-3 py-1.5 text-xs text-nyte-muted transition-colors duration-snap hover:text-nyte-offwhite disabled:opacity-50"
          >
            Keep membership
          </button>
          <button
            onClick={() => setCancelAtPeriodEnd(true)}
            disabled={loading}
            className="cursor-pointer rounded-chip border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs text-red-400 transition-colors duration-snap hover:bg-red-500/20 disabled:opacity-50"
          >
            {loading ? "…" : "Yes, cancel"}
          </button>
        </div>
        {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={() => setConfirming(true)}
        disabled={loading}
        className="cursor-pointer text-sm text-nyte-muted transition-colors duration-snap hover:text-red-400 disabled:opacity-50"
      >
        Cancel membership
      </button>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}
