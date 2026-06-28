"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function CancelSubscriptionButton({ userId }: { userId: string }) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function cancel() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/subscription-cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not cancel subscription");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not cancel subscription");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return <span className="text-xs text-nyte-gold">Cancels at period end</span>;
  }

  return (
    <div className="text-right">
      <Button size="sm" variant="ghost" disabled={loading} onClick={cancel}>
        {loading ? "..." : "Cancel"}
      </Button>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}
