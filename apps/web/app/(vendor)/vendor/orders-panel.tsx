"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Database } from "@nyte/shared";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Order = Database["public"]["Tables"]["orders"]["Row"];

const NEXT_STATUS: Record<string, "preparing" | "ready" | "fulfilled"> = {
  paid: "preparing",
  preparing: "ready",
  ready: "fulfilled",
};

function OrderRow({ order }: { order: Order }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const next = NEXT_STATUS[order.status];

  async function advance() {
    if (!next) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/vendor-orders-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_id: order.id, status: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not update order");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update order");
      setLoading(false);
    }
  }

  return (
    <li className="rounded-xl border border-nyte-border p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-nyte-offwhite">
            {order.is_gift ? `Gift for ${order.recipient_name}` : "Order"} —{" "}
            {order.total_amount.toFixed(2)} {order.currency}
          </p>
          <p className="text-xs capitalize text-nyte-muted">{order.status}</p>
        </div>
        {next && (
          <Button size="sm" disabled={loading} onClick={advance}>
            {loading ? "..." : `Mark ${next}`}
          </Button>
        )}
      </div>
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
    </li>
  );
}

export function OrdersPanel({ orders }: { orders: Order[] }) {
  return (
    <Card>
      <h2 className="font-display text-lg text-nyte-offwhite">Orders</h2>
      {orders.length === 0 ? (
        <p className="mt-2 text-sm text-nyte-muted">No active orders.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {orders.map((order) => (
            <OrderRow key={order.id} order={order} />
          ))}
        </ul>
      )}
    </Card>
  );
}
