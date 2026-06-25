"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Database } from "@nyte/shared";

type Subscription = Database["public"]["Tables"]["subscriptions"]["Row"];

export function CancelControl({ subscription }: { subscription: Subscription | null }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!subscription) return null;

  async function setCancelAtPeriodEnd(value: boolean) {
    if (value && !window.confirm("Cancel your subscription at the end of the current period?")) {
      return;
    }
    setLoading(true);
    setError(null);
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

  return (
    <div className="mt-2">
      {subscription.cancel_at_period_end ? (
        <button
          onClick={() => setCancelAtPeriodEnd(false)}
          disabled={loading}
          className="text-sm font-medium text-nyte-gold hover:underline disabled:opacity-50"
        >
          {loading ? "..." : "Resume membership"}
        </button>
      ) : (
        <button
          onClick={() => setCancelAtPeriodEnd(true)}
          disabled={loading}
          className="text-sm font-medium text-nyte-muted hover:text-red-400 disabled:opacity-50"
        >
          {loading ? "..." : "Cancel membership"}
        </button>
      )}
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}
