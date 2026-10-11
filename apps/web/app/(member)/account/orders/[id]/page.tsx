import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getDemoRole } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { OrderStatusTracker } from "./order-status-tracker";
import { demoOrderById, demoOrderItemsFor } from "@/lib/demo/fixtures";

export default async function OrderDetailPage({
  params: paramsPromise,
  searchParams: searchParamsPromise,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ checkout?: string }>;
}) {
  const [params, searchParams] = await Promise.all([paramsPromise, searchParamsPromise]);
  const isDemo = (await getDemoRole()) === "member";

  const [order, items] = isDemo
    ? [demoOrderById(params.id), demoOrderItemsFor(params.id)]
    : await (async () => {
        const supabase = await createClient();
        const [{ data: orderRow }, { data: itemsRow }] = await Promise.all([
          supabase.from("orders").select("*").eq("id", params.id).maybeSingle(),
          supabase.from("order_items").select("*").eq("order_id", params.id),
        ]);
        return [orderRow, itemsRow];
      })();

  if (!order) {
    notFound();
  }

  return (
    <Container size="narrow" className="py-20">
      <OrderStatusTracker
        initialOrder={order}
        items={items ?? []}
        isNewOrder={searchParams.checkout === "success"}
        disableRealtime={isDemo}
      />
    </Container>
  );
}
