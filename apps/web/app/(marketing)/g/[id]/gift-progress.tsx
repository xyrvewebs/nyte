"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isDemoClient } from "@/lib/demo/client";

type Progress = { balance: number; target_amount: number; status: string };

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

export function GiftProgress({
  giftId,
  currency,
  initial,
}: {
  giftId: string;
  currency: string;
  initial: Progress;
}) {
  const [progress, setProgress] = useState<Progress>(initial);

  useEffect(() => {
    // Nothing to subscribe to in demo mode — the fixture balance is static,
    // and a Realtime channel against a dead host just retries forever.
    if (isDemoClient()) return;

    const supabase = createClient();
    const channel = supabase
      .channel(`gift:${giftId}`)
      .on("broadcast", { event: "progress" }, ({ payload }) => {
        setProgress(payload as Progress);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [giftId]);

  const pct = Math.min(100, Math.round((progress.balance / progress.target_amount) * 100));

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <p className="font-display text-2xl text-nyte-gold">
          {formatCurrency(progress.balance, currency)}
        </p>
        <p className="text-sm text-nyte-muted">
          of {formatCurrency(progress.target_amount, currency)}
        </p>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-nyte-surface">
        <div
          className="h-full rounded-full bg-nyte-gold transition-[width] duration-500 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
