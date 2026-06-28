"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const STATUSES = ["new", "contacted", "qualified", "rejected", "onboarded"] as const;

export function LeadStatusSelect({
  leadId,
  initialStatus,
}: {
  leadId: string;
  initialStatus: (typeof STATUSES)[number];
}) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function update(next: (typeof STATUSES)[number]) {
    setStatus(next);
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/vendor-lead-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead_id: leadId, status: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not update status");
      router.refresh();
    } catch (err) {
      setStatus(initialStatus);
      setError(err instanceof Error ? err.message : "Could not update status");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <select
        value={status}
        disabled={saving}
        onChange={(e) => update(e.target.value as (typeof STATUSES)[number])}
        className="rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}
