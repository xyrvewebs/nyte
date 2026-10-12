import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getDemoRole } from "@/lib/auth/roles";
import { demoPublicOrder } from "@/lib/demo/fixtures";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Card } from "@/components/ui/card";
import { OrderConfirmedBanner } from "./order-confirmed-banner";

export default async function PublicOrderPage({
  params: paramsPromise,
  searchParams: searchParamsPromise,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ checkout?: string }>;
}) {
  const [params, searchParams] = await Promise.all([paramsPromise, searchParamsPromise]);
  const isDemo = (await getDemoRole()) !== null;

  const order = isDemo
    ? demoPublicOrder(params.id)
    : await (async () => {
        const supabase = await createClient();
        const { data, error } = await supabase
          .schema("app")
          .rpc("get_public_order", { p_order_id: params.id });
        return error ? null : data?.[0];
      })();

  if (!order || !order.id) {
    notFound();
  }

  return (
    <Section className="pt-40 sm:pt-48">
      <Container size="narrow">
        {searchParams.checkout === "success" && <OrderConfirmedBanner recipientName={order.recipient_name} />}
        <Card tone="notice" elevated className="nyte-glow-bg animate-fade-up">
          <p className="text-xs uppercase tracking-wider text-nyte-gold">A gift for you</p>
          <h1 className="mt-3 font-display text-3xl leading-tight text-nyte-offwhite sm:text-4xl">
            {order.recipient_name ? `${order.recipient_name}, ` : ""}someone got you something
            from {order.vendor_name}
          </h1>

          <ul className="mt-8 divide-y divide-nyte-border">
            {(order.items ?? []).map((item: { name: string; quantity: number }, i: number) => (
              <li key={i} className="py-3 text-sm text-nyte-offwhite">
                {item.quantity}× {item.name}
              </li>
            ))}
          </ul>

          <p className="mt-8 rounded-xl border border-nyte-border bg-nyte-surface px-5 py-4 text-sm capitalize text-nyte-muted">
            Status: {order.status}
          </p>

          <p className="mt-5 text-xs leading-relaxed text-nyte-muted">
            Show this page at {order.vendor_name} to pick it up.
          </p>
        </Card>
      </Container>
    </Section>
  );
}
