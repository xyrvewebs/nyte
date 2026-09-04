"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isDemoClient } from "@/lib/demo/client";
import { Button } from "@/components/ui/button";

const DONE_STATUSES = ["funded", "locked", "redeemed", "expired", "canceled", "refunded"];

export function ContributeForm({
  giftId,
  initialStatus,
}: {
  giftId: string;
  initialStatus: string;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [amount, setAmount] = useState("");
  const [contributorName, setContributorName] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // See gift-progress.tsx — no live channel to join in demo mode.
    if (isDemoClient()) return;

    const supabase = createClient();
    const channel = supabase
      .channel(`gift:${giftId}`)
      .on("broadcast", { event: "progress" }, ({ payload }) => {
        setStatus((payload as { status: string }).status);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [giftId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/gift-contributions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gift_id: giftId,
          amount: Number(amount),
          contributor_name: contributorName || undefined,
          note: note || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not start checkout");
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start checkout");
      setLoading(false);
    }
  }

  if (DONE_STATUSES.includes(status)) {
    return (
      <p className="rounded-xl border border-nyte-gold/30 bg-nyte-gold/10 px-4 py-3 text-sm text-nyte-gold">
        This gift is fully funded — thank you to everyone who chipped in.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-sm font-medium text-nyte-muted">Amount</label>
        <input
          required
          type="number"
          min="1"
          step="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="mt-1 w-full rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
        />
      </div>
      <div>
        <label className="text-sm font-medium text-nyte-muted">Your name (optional)</label>
        <input
          value={contributorName}
          onChange={(e) => setContributorName(e.target.value)}
          className="mt-1 w-full rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
        />
      </div>
      <div>
        <label className="text-sm font-medium text-nyte-muted">Message (optional)</label>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="mt-1 w-full rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
        />
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Redirecting..." : "Contribute"}
      </Button>
    </form>
  );
}
