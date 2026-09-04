"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Database } from "@nyte/shared";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/watermelon/table";

type Order = Database["public"]["Tables"]["orders"]["Row"];

const NEXT_STATUS: Record<string, "preparing" | "ready" | "fulfilled"> = {
  paid: "preparing",
  preparing: "ready",
  ready: "fulfilled",
};

const STATUS_VARIANT: Record<Order["status"], "outline" | "new" | "neutral"> = {
  pending: "neutral",
  paid: "outline",
  preparing: "outline",
  ready: "outline",
  fulfilled: "new",
  canceled: "neutral",
};

function OrderTableRow({ order }: { order: Order }) {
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
    <TableRow>
      <TableCell>
        <p className="text-nyte-offwhite">{order.is_gift ? `Gift for ${order.recipient_name}` : "Order"}</p>
        {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
      </TableCell>
      <TableCell>
        {order.total_amount.toFixed(2)} {order.currency}
      </TableCell>
      <TableCell>
        <Badge variant={STATUS_VARIANT[order.status]}>{order.status}</Badge>
      </TableCell>
      <TableCell className="text-right">
        {next && (
          <Button size="sm" disabled={loading} onClick={advance}>
            {loading ? "..." : `Mark ${next}`}
          </Button>
        )}
      </TableCell>
    </TableRow>
  );
}

export function OrdersPanel({ orders }: { orders: Order[] }) {
  return (
    <Card>
      <h2 className="font-display text-lg text-nyte-offwhite">Orders</h2>
      {orders.length === 0 ? (
        <p className="mt-2 text-sm text-nyte-muted">No active orders.</p>
      ) : (
        <div className="-mx-6 mt-4 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <OrderTableRow key={order.id} order={order} />
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </Card>
  );
}
