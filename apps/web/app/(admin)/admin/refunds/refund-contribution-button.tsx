"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function RefundContributionButton({ contributionId }: { contributionId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function refund() {
    if (!window.confirm("Refund this contribution? This cannot be undone.")) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/refund-contribution", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contribution_id: contributionId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not refund this contribution");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not refund this contribution");
      setLoading(false);
    }
  }

  return (
    <div className="text-right">
      <Button size="sm" variant="ghost" disabled={loading} onClick={refund}>
        {loading ? "Refunding..." : "Refund"}
      </Button>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}
