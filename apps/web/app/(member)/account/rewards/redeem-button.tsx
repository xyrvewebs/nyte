"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function RedeemButton({
  catalogItemId,
  costCoins,
  balance,
}: {
  catalogItemId: string;
  costCoins: number;
  balance: number;
}) {
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const canAfford = balance >= costCoins;

  async function redeem() {
    setState("loading");
    setError(null);
    try {
      const idempotencyKey = crypto.randomUUID();
      const res = await fetch("/api/redeem-nytecoin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ catalog_item_id: catalogItemId, idempotency_key: idempotencyKey }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Redemption failed");
      setState("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Redemption failed");
      setState("error");
    }
  }

  if (state === "success") {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-nyte-gold">
        <svg viewBox="0 0 16 16" fill="currentColor" className="h-4 w-4" aria-hidden="true">
          <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm3.35 5.65a.75.75 0 0 1 0 1.06l-3.5 3.5a.75.75 0 0 1-1.06 0l-1.5-1.5a.75.75 0 1 1 1.06-1.06L7.5 9.69l2.97-2.97a.75.75 0 0 1 1.06-.07z" />
        </svg>
        Redeemed — check your email
      </span>
    );
  }

  return (
    <div className="space-y-1.5">
      <Button
        size="sm"
        variant={canAfford ? "primary" : "ghost"}
        disabled={!canAfford || state === "loading"}
        onClick={redeem}
      >
        {state === "loading" ? "Redeeming…" : `Redeem · ${costCoins.toLocaleString()} NC`}
      </Button>
      {!canAfford && (
        <p className="text-xs text-nyte-muted">Need {(costCoins - balance).toLocaleString()} more NC</p>
      )}
      {state === "error" && error && (
        <p className="text-xs text-red-400">{error}</p>
      )}
    </div>
  );
}
