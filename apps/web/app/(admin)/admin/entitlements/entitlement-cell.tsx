"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function EntitlementCell({
  tier,
  featureKey,
  initialValue,
}: {
  tier: string;
  featureKey: string;
  initialValue: unknown;
}) {
  const router = useRouter();
  const [text, setText] = useState(JSON.stringify(initialValue ?? null));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      setError("Invalid JSON");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/tier-entitlement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier, feature_key: featureKey, value: parsed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not save");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          if (text !== JSON.stringify(initialValue ?? null)) save();
        }}
        disabled={saving}
        className="w-28 rounded border border-nyte-border bg-nyte-surface px-2 py-1 text-xs text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
      />
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}
