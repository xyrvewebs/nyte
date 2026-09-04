"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Database } from "@nyte/shared";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ConnectPayoutsButton } from "./connect-payouts-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/watermelon/table";

type Vendor = Database["public"]["Tables"]["vendors"]["Row"];
type Payout = Database["public"]["Tables"]["payouts"]["Row"];

const SCHEDULE_LABELS: Record<Vendor["payout_schedule"], string> = {
  manual: "Manual — I'll trigger payouts myself",
  daily: "Daily",
  weekly: "Weekly (Mondays)",
};

const STATUS_TONE: Record<Payout["status"], string> = {
  pending: "text-nyte-muted",
  in_transit: "text-nyte-gold",
  paid: "text-nyte-gold",
  failed: "text-red-400",
  canceled: "text-nyte-muted",
};

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

export function PayoutsPanel({ vendor, payouts }: { vendor: Vendor; payouts: Payout[] }) {
  const router = useRouter();
  const [schedule, setSchedule] = useState(vendor.payout_schedule);
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function updateSchedule(next: Vendor["payout_schedule"]) {
    setSchedule(next);
    setSavingSchedule(true);
    setError(null);
    try {
      const res = await fetch("/api/vendor-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payout_schedule: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not save schedule");
      router.refresh();
    } catch (err) {
      setSchedule(vendor.payout_schedule);
      setError(err instanceof Error ? err.message : "Could not save schedule");
    } finally {
      setSavingSchedule(false);
    }
  }

  async function runPayout() {
    setRunning(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/vendor-payout", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not run payout");
      if (data.skipped === "not_connected") {
        setMessage("Connect a Stripe payout account first.");
      } else if (data.skipped === "nothing_due") {
        setMessage("Nothing to settle right now.");
      } else {
        setMessage("Payout sent.");
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not run payout");
    } finally {
      setRunning(false);
    }
  }

  return (
    <Card>
      <h2 className="font-display text-lg text-nyte-offwhite">Payouts</h2>

      {vendor.stripe_account_id ? (
        <>
          <label className="mt-4 block">
            <span className="text-sm font-medium text-nyte-muted">Payout schedule</span>
            <select
              value={schedule}
              disabled={savingSchedule}
              onChange={(e) => updateSchedule(e.target.value as Vendor["payout_schedule"])}
              className="mt-1 w-full rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
            >
              {Object.entries(SCHEDULE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <Button size="sm" className="mt-4" onClick={runPayout} disabled={running}>
            {running ? "Running..." : "Run payout now"}
          </Button>

          {message && <p className="mt-3 text-sm text-nyte-gold">{message}</p>}
          {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

          <div className="mt-6 border-t border-nyte-border pt-4">
            <h3 className="text-sm font-medium text-nyte-muted">History</h3>
            {payouts.length === 0 ? (
              <p className="mt-2 text-sm text-nyte-muted">No payouts yet.</p>
            ) : (
              <div className="-mx-6 mt-2 overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payouts.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell className="text-nyte-offwhite">
                          {formatCurrency(p.amount, p.currency)}
                        </TableCell>
                        <TableCell className={STATUS_TONE[p.status]}>{p.status}</TableCell>
                        <TableCell className="text-right text-xs text-nyte-muted">
                          {new Date(p.created_at).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          <p className="mt-2 text-sm text-nyte-muted">
            Connect a Stripe Express account to receive payouts.
          </p>
          <div className="mt-4">
            <ConnectPayoutsButton />
          </div>
        </>
      )}
    </Card>
  );
}
