"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";

type Analytics = {
  total_redemptions: number;
  total_drawdown: number;
  last_30_days: { date: string; count: number; amount: number }[];
  unique_visitors: number;
  repeat_visitors: number;
};

export function VendorAnalytics() {
  const [data, setData] = useState<Analytics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/vendor-analytics", { method: "POST" })
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? "Could not load analytics");
        if (active) setData(body);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load analytics");
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <Card>
        <h2 className="font-display text-lg text-nyte-offwhite">Analytics</h2>
        <p className="mt-2 text-sm text-red-400">{error}</p>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <h2 className="font-display text-lg text-nyte-offwhite">Analytics</h2>
        <p className="mt-2 text-sm text-nyte-muted">Loading...</p>
      </Card>
    );
  }

  const maxCount = Math.max(1, ...data.last_30_days.map((d) => d.count));

  return (
    <Card>
      <h2 className="font-display text-lg text-nyte-offwhite">Analytics</h2>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <p className="font-display text-2xl text-nyte-gold">{data.total_redemptions}</p>
          <p className="text-xs text-nyte-muted">Redemptions</p>
        </div>
        <div>
          <p className="font-display text-2xl text-nyte-gold">
            ${data.total_drawdown.toFixed(2)}
          </p>
          <p className="text-xs text-nyte-muted">Total drawdown</p>
        </div>
        <div>
          <p className="font-display text-2xl text-nyte-gold">{data.unique_visitors}</p>
          <p className="text-xs text-nyte-muted">Unique visitors</p>
        </div>
        <div>
          <p className="font-display text-2xl text-nyte-gold">{data.repeat_visitors}</p>
          <p className="text-xs text-nyte-muted">Repeat visitors</p>
        </div>
      </div>

      {data.last_30_days.length > 0 && (
        <div className="mt-6 border-t border-nyte-border pt-4">
          <h3 className="text-sm font-medium text-nyte-muted">Last 30 days</h3>
          <div className="mt-3 space-y-1">
            {data.last_30_days.map((d) => (
              <div key={d.date} className="flex items-center gap-2">
                <span className="w-20 shrink-0 text-xs text-nyte-muted">{d.date.slice(5)}</span>
                <div className="h-2 flex-1 rounded bg-nyte-surface-raised">
                  <div
                    className="h-2 rounded bg-nyte-gold"
                    style={{ width: `${(d.count / maxCount) * 100}%` }}
                  />
                </div>
                <span className="w-8 shrink-0 text-right text-xs text-nyte-muted">{d.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
