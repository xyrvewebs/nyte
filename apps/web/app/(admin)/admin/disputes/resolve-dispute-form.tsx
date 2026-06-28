"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Database } from "@nyte/shared";
import { Button } from "@/components/ui/button";

type Dispute = Database["public"]["Tables"]["disputes"]["Row"];

export function ResolveDisputeForm({ dispute }: { dispute: Dispute }) {
  const router = useRouter();
  const [status, setStatus] = useState<"investigating" | "resolved" | "rejected">(
    "investigating"
  );
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/dispute-resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dispute_id: dispute.id,
          status,
          resolution_note: note || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not update dispute");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update dispute");
    } finally {
      setLoading(false);
    }
  }

  return (
    <li className="rounded-xl border border-nyte-border p-4">
      <p className="text-sm text-nyte-offwhite">{dispute.reason}</p>
      <p className="mt-0.5 text-xs text-nyte-muted">
        raised by {dispute.raised_by}
        {dispute.redemption_id ? ` · redemption ${dispute.redemption_id}` : ""}
      </p>

      <div className="mt-3 flex flex-wrap items-end gap-3">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as typeof status)}
          className="rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
        >
          <option value="investigating">Investigating</option>
          <option value="resolved">Resolved</option>
          <option value="rejected">Rejected</option>
        </select>
        <input
          type="text"
          placeholder="Resolution note (optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="flex-1 rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
        />
        <Button size="sm" disabled={loading} onClick={submit}>
          {loading ? "Saving..." : "Save"}
        </Button>
      </div>
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
    </li>
  );
}
