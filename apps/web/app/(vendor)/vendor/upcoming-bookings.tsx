"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Database } from "@nyte/shared";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Booking = Database["public"]["Tables"]["bookings"]["Row"];

function CompleteBookingRow({ booking }: { booking: Booking }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function complete() {
    const final_amount = Number(amount);
    if (!final_amount || final_amount <= 0) {
      setError("Enter the bill amount first");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/vendor-bookings-complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ booking_id: booking.id, final_amount }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not complete booking");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not complete booking");
      setLoading(false);
    }
  }

  return (
    <li className="text-sm">
      <div className="flex items-center justify-between">
        <span className="capitalize text-nyte-offwhite">{booking.type}</span>
        <span className="text-xs text-nyte-muted">
          {new Date(booking.scheduled_for).toLocaleString()}
        </span>
      </div>

      {editing ? (
        <div className="mt-2 flex items-center gap-2">
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="Bill amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-32 rounded border border-nyte-border bg-nyte-surface px-2 py-1 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
          />
          <Button size="sm" disabled={loading} onClick={complete}>
            {loading ? "Saving..." : "Confirm"}
          </Button>
          <button
            onClick={() => setEditing(false)}
            className="text-xs text-nyte-muted hover:text-nyte-offwhite"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          onClick={() => setEditing(true)}
          className="mt-1 text-xs text-nyte-gold hover:underline"
        >
          Mark completed
        </button>
      )}
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </li>
  );
}

export function UpcomingBookings({ bookings }: { bookings: Booking[] }) {
  return (
    <Card>
      <h2 className="font-display text-lg text-nyte-offwhite">Upcoming bookings</h2>
      {bookings.length === 0 ? (
        <p className="mt-2 text-sm text-nyte-muted">No upcoming bookings.</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {bookings.map((booking) => (
            <CompleteBookingRow key={booking.id} booking={booking} />
          ))}
        </ul>
      )}
    </Card>
  );
}
