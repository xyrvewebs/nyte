"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DEMO_NOTICE, isDemoClient } from "@/lib/demo/client";

export function ClaimDealButton({ dealId }: { dealId: string }) {
  const [loading, setLoading] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function claim() {
    setError(null);
    if (isDemoClient()) {
      setError(DEMO_NOTICE);
      return;
    }
    setLoading(true);
    // One request_id per tap: the server treats a repeat of it as a no-op.
    const body = JSON.stringify({ deal_id: dealId, request_id: crypto.randomUUID() });
    try {
      let res: Response | undefined;
      for (let attempt = 0; attempt < 2 && !res; attempt++) {
        try {
          res = await fetch("/api/deal-claims", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body,
          });
        } catch (err) {
          if (attempt === 1) throw err;
        }
      }
      const data = await res!.json();
      if (!res!.ok) throw new Error(data.error ?? "Could not claim this deal");
      setClaimed(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not claim this deal");
    } finally {
      setLoading(false);
    }
  }

  if (claimed) {
    return (
      <p className="text-sm text-nyte-gold">
        Claimed.{" "}
        <Link href="/account/deals" className="underline underline-offset-4">
          Show your QR at the venue →
        </Link>
      </p>
    );
  }

  return (
    <div>
      <Button size="sm" onClick={claim} disabled={loading}>
        {loading ? "Claiming..." : "Claim deal"}
      </Button>
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
    </div>
  );
}
