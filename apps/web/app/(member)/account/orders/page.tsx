import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser, getDemoRole } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Database } from "@nyte/shared";
import { DEMO_ORDERS, DEMO_MEMBER_ID, DEMO_VENUES_BY_ID } from "@/lib/demo/fixtures";

type OrderRow = Database["public"]["Tables"]["orders"]["Row"];

const STATUS_LABEL: Record<OrderRow["status"], string> = {
  pending: "Pending",
  paid: "Paid",
  preparing: "Preparing",
  ready: "Ready",
  fulfilled: "Fulfilled",
  canceled: "Canceled",
};

const STATUS_VARIANT: Record<OrderRow["status"], "outline" | "new" | "neutral"> = {
  pending: "neutral",
  paid: "outline",
  preparing: "outline",
  ready: "outline",
  fulfilled: "new",
  canceled: "neutral",
};

export default async function OrdersPage() {
  const isDemo = (await getDemoRole()) === "member";
  const user = await getSessionUser();
  const supabase = await createClient();

  const orders = isDemo
    ? DEMO_ORDERS.filter((o) => o.buyer_id === DEMO_MEMBER_ID)
    : (
        await supabase
          .from("orders")
          .select("id, vendor_id, status, total_amount, currency, nytecoin_earned, created_at")
          .eq("buyer_id", user!.id)
          .order("created_at", { ascending: false })
          .limit(50)
      ).data;

  // Resolve vendor names for the orders we got
  const vendorMap = new Map<string, string>();
  if (isDemo) {
    DEMO_VENUES_BY_ID.forEach((v) => vendorMap.set(v.id, v.name));
  } else {
    const vendorIds = [...new Set((orders ?? []).map((o) => o.vendor_id))];
    if (vendorIds.length > 0) {
      const { data: vendors } = await supabase
        .from("vendors")
        .select("id, name")
        .in("id", vendorIds);
      (vendors ?? []).forEach((v) => vendorMap.set(v.id, v.name));
    }
  }

  return (
    <Container className="py-16">
      <h1 className="font-display text-2xl text-nyte-offwhite">Your Orders</h1>

      <div className="mt-8 space-y-3">
        {!orders || orders.length === 0 ? (
          <Card>
            <p className="text-sm text-nyte-muted">No orders yet.</p>
            <Link
              href="/account/shop"
              className="mt-4 inline-block text-sm text-nyte-gold hover:underline"
            >
              Browse the shop
            </Link>
          </Card>
        ) : (
          orders.map((order) => {
            const vendorName = vendorMap.get(order.vendor_id) ?? "Order";
            const date = new Date(order.created_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            });
            return (
              <Link key={order.id} href={`/account/orders/${order.id}`}>
                <Card interactive className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-base text-nyte-offwhite">
                      {vendorName}
                    </p>
                    <p className="mt-1 text-xs text-nyte-muted">{date}</p>
                    {order.nytecoin_earned > 0 && (
                      <p className="mt-1 text-xs text-nyte-gold">
                        +{order.nytecoin_earned} NC earned
                      </p>
                    )}
                  </div>

                  <div className="flex flex-shrink-0 flex-col items-end gap-2">
                    <Badge variant={STATUS_VARIANT[order.status]}>
                      {STATUS_LABEL[order.status]}
                    </Badge>
                    <span className="font-display text-base text-nyte-offwhite">
                      ${order.total_amount.toFixed(2)}
                    </span>
                  </div>
                </Card>
              </Link>
            );
          })
        )}
      </div>
    </Container>
  );
}
