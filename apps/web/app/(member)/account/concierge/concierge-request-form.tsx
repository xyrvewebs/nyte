"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const CATEGORIES = [
  { value: "nightlife", label: "Nightlife / VIP access" },
  { value: "restaurant", label: "Restaurant reservation" },
  { value: "event", label: "Event tickets" },
  { value: "transportation", label: "Transportation" },
  { value: "beauty", label: "Beauty / barber" },
  { value: "other", label: "Other" },
];

export function ConciergeRequestForm() {
  const router = useRouter();
  const [category, setCategory] = useState(CATEGORIES[0].value);
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSubmitted(false);
    try {
      const res = await fetch("/api/concierge-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, details: details || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not submit request");
      setDetails("");
      setSubmitted(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit request");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <h2 className="font-display text-lg text-nyte-offwhite">New request</h2>
      <form onSubmit={submit} className="mt-4 space-y-4">
        <label className="block">
          <span className="text-sm font-medium text-nyte-muted">Category</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1 w-full rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium text-nyte-muted">Details</span>
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            rows={3}
            placeholder="What can we help with?"
            className="mt-1 w-full rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
          />
        </label>

        {error && <p className="text-sm text-red-400">{error}</p>}
        {submitted && !error && <p className="text-sm text-nyte-gold">Request sent.</p>}

        <Button type="submit" size="sm" disabled={loading}>
          {loading ? "Sending..." : "Send request"}
        </Button>
      </form>
    </Card>
  );
}
