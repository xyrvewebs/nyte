"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Vendor = {
  id: string;
  name: string;
  category: string | null;
  hours: unknown;
  photo_urls: string[];
};

export function BookingForm({ vendors }: { vendors: Vendor[] }) {
  const router = useRouter();
  const [vendorId, setVendorId] = useState(vendors[0]?.id ?? "");
  const [scheduledFor, setScheduledFor] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!vendorId || !scheduledFor) {
      setError("Choose a venue and a date/time");
      return;
    }
    setLoading(true);
    setError(null);
    setSubmitted(false);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendor_id: vendorId,
          type: "restaurant",
          scheduled_for: new Date(scheduledFor).toISOString(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not request reservation");
      setSubmitted(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not request reservation");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <h2 className="font-display text-lg text-nyte-offwhite">Request a reservation</h2>
      <form onSubmit={submit} className="mt-4 space-y-4">
        <label className="block">
          <span className="text-sm font-medium text-nyte-muted">Venue</span>
          <select
            value={vendorId}
            onChange={(e) => setVendorId(e.target.value)}
            className="mt-1 w-full rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
          >
            {vendors.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium text-nyte-muted">Date &amp; time</span>
          <input
            type="datetime-local"
            value={scheduledFor}
            onChange={(e) => setScheduledFor(e.target.value)}
            className="mt-1 w-full rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
          />
        </label>

        {error && <p className="text-sm text-red-400">{error}</p>}
        {submitted && !error && (
          <p className="text-sm text-nyte-gold">Reservation requested.</p>
        )}

        <Button type="submit" size="sm" disabled={loading}>
          {loading ? "Requesting..." : "Request reservation"}
        </Button>
      </form>
    </Card>
  );
}
