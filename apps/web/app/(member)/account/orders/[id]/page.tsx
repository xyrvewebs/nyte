import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/container";
import { OrderStatusTracker } from "./order-status-tracker";

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { checkout?: string };
}) {
  const supabase = await createClient();

  const [{ data: order }, { data: items }] = await Promise.all([
    supabase.from("orders").select("*").eq("id", params.id).maybeSingle(),
    supabase.from("order_items").select("*").eq("order_id", params.id),
  ]);

  if (!order) {
    notFound();
  }

  return (
    <Container size="narrow" className="py-20">
      <OrderStatusTracker
        initialOrder={order}
        items={items ?? []}
        isNewOrder={searchParams.checkout === "success"}
      />
    </Container>
  );
}
