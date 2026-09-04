"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { Database } from "@nyte/shared";

type Order = Database["public"]["Tables"]["orders"]["Row"];
type OrderStatus = Order["status"];
type OrderItem = Database["public"]["Tables"]["order_items"]["Row"];

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; variant: "outline" | "promo" | "new" | "neutral"; pulse: boolean }
> = {
  pending: { label: "Order placed", variant: "neutral", pulse: false },
  paid: { label: "Payment confirmed", variant: "new", pulse: false },
  preparing: { label: "Being prepared", variant: "outline", pulse: true },
  ready: { label: "Ready for pickup", variant: "promo", pulse: false },
  fulfilled: { label: "Completed", variant: "neutral", pulse: false },
  canceled: { label: "Canceled", variant: "neutral", pulse: false },
};

const STATUS_STEPS: OrderStatus[] = ["pending", "paid", "preparing", "ready", "fulfilled"];

export function OrderStatusTracker({
  initialOrder,
  items,
  isNewOrder = false,
  disableRealtime = false,
}: {
  initialOrder: Order;
  items: OrderItem[];
  isNewOrder?: boolean;
  /** Demo mode has nothing real to subscribe to. */
  disableRealtime?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [status, setStatus] = useState<OrderStatus>(initialOrder.status);
  const [showSuccess, setShowSuccess] = useState(isNewOrder);
  const config = STATUS_CONFIG[status];

  useEffect(() => {
    if (!isNewOrder) return;
    router.replace(pathname, { scroll: false });
  }, [isNewOrder, pathname, router]);
  const isCanceled = status === "canceled";
  const currentStepIndex = STATUS_STEPS.indexOf(status);

  useEffect(() => {
    if (disableRealtime) return;

    const supabase = createClient();
    const channel = supabase
      .channel(`order:${initialOrder.id}`)
      .on<Order>(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: `id=eq.${initialOrder.id}`,
        },
        (payload) => {
          if (payload.new.status) {
            setStatus(payload.new.status);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [initialOrder.id, disableRealtime]);

  return (
    <Card elevated className="animate-fade-up">
      {/* New-order success banner */}
      {showSuccess && (
        <div className="mb-6 flex items-start justify-between gap-4 rounded-card border border-nyte-gold/30 bg-nyte-gold/8 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border border-nyte-gold/40 bg-nyte-gold/15">
              <svg viewBox="0 0 16 16" fill="currentColor" className="h-3.5 w-3.5 text-nyte-gold" aria-hidden="true">
                <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm3.35 5.65a.75.75 0 0 1 0 1.06l-3.5 3.5a.75.75 0 0 1-1.06 0l-1.5-1.5a.75.75 0 1 1 1.06-1.06L7.5 9.69l2.97-2.97a.75.75 0 0 1 1.06-.07z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-nyte-gold">Order confirmed!</p>
              <p className="text-xs text-nyte-muted">Payment received — status updates live below.</p>
            </div>
          </div>
          <button
            onClick={() => setShowSuccess(false)}
            aria-label="Dismiss"
            className="flex-shrink-0 text-nyte-muted transition-colors duration-snap hover:text-nyte-offwhite"
          >
            <svg viewBox="0 0 16 16" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
              <path d="M4.293 4.293a1 1 0 0 1 1.414 0L8 6.586l2.293-2.293a1 1 0 1 1 1.414 1.414L9.414 8l2.293 2.293a1 1 0 0 1-1.414 1.414L8 9.414l-2.293 2.293a1 1 0 0 1-1.414-1.414L6.586 8 4.293 5.707a1 1 0 0 1 0-1.414z" />
            </svg>
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-nyte-gold">Order</p>
          <h1 className="mt-2 font-display text-3xl text-nyte-offwhite">{config.label}</h1>
          <p className="mt-1 font-mono text-xs text-nyte-muted">
            #{initialOrder.id.slice(0, 8).toUpperCase()}
          </p>
        </div>
        <div className="flex items-center gap-2.5 pt-1">
          {config.pulse && (
            <span className="relative flex h-2.5 w-2.5 flex-shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-nyte-gold opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-nyte-gold" />
            </span>
          )}
          <Badge variant={config.variant}>{config.label}</Badge>
        </div>
      </div>

      {/* Progress stepper */}
      {!isCanceled && (
        <div className="mt-10 flex items-start">
          {STATUS_STEPS.map((step, i) => {
            const done = currentStepIndex >= i;
            const active = currentStepIndex === i;
            const stepConfig = STATUS_CONFIG[step];
            return (
              <div key={step} className="flex flex-1 flex-col items-center">
                <div className="flex w-full items-center">
                  {/* Left connector */}
                  <div
                    className={`h-px flex-1 transition-colors duration-500 ${
                      i === 0 ? "bg-transparent" : done ? "bg-nyte-gold" : "bg-nyte-border"
                    }`}
                  />
                  {/* Step dot */}
                  <div
                    className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border text-[10px] font-bold transition-all duration-500 ${
                      done
                        ? "border-nyte-gold bg-nyte-gold text-black"
                        : "border-nyte-border bg-nyte-surface text-nyte-muted"
                    } ${active && config.pulse ? "ring-2 ring-nyte-gold/30 ring-offset-2 ring-offset-nyte-surface" : ""}`}
                  >
                    {done ? (
                      <svg viewBox="0 0 12 12" fill="currentColor" className="h-3 w-3">
                        <path d="M10.3 2.7a1 1 0 0 1 0 1.4l-5 5a1 1 0 0 1-1.4 0l-2-2a1 1 0 1 1 1.4-1.4L4.6 7l4.3-4.3a1 1 0 0 1 1.4 0z" />
                      </svg>
                    ) : (
                      <span>{i + 1}</span>
                    )}
                  </div>
                  {/* Right connector */}
                  <div
                    className={`h-px flex-1 transition-colors duration-500 ${
                      i === STATUS_STEPS.length - 1
                        ? "bg-transparent"
                        : currentStepIndex > i
                          ? "bg-nyte-gold"
                          : "bg-nyte-border"
                    }`}
                  />
                </div>
                {/* Label — hidden on mobile to avoid overflow */}
                <p
                  className={`mt-2 hidden text-center text-[10px] leading-tight sm:block ${
                    done ? "text-nyte-gold" : "text-nyte-muted"
                  }`}
                >
                  {stepConfig.label}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Items */}
      <ul className="mt-10 divide-y divide-nyte-border">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between py-3 text-sm">
            <span className="text-nyte-offwhite">
              {item.quantity}× {item.name}
            </span>
            <span className="tabular-nums text-nyte-muted">
              ${(item.unit_price * item.quantity).toFixed(2)}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-2 flex items-center justify-between border-t border-nyte-border pt-5">
        <span className="text-sm text-nyte-muted">Total</span>
        <span className="font-display text-xl text-nyte-gold">
          ${initialOrder.total_amount.toFixed(2)}{" "}
          <span className="text-sm font-sans">{initialOrder.currency.toUpperCase()}</span>
        </span>
      </div>

      {/* Status-specific callouts */}
      {status === "ready" && (
        <div className="mt-6 rounded-card border border-nyte-gold/30 bg-nyte-gold/8 px-4 py-3.5">
          <p className="text-sm font-medium text-nyte-gold">Your order is ready.</p>
          <p className="mt-0.5 text-xs text-nyte-muted">
            Show this screen at the venue to pick it up.
          </p>
        </div>
      )}

      {status === "fulfilled" && (
        <div className="mt-6 text-xs text-nyte-muted">
          <p>Order complete — thanks for using NYTE.</p>
          {initialOrder.nytecoin_earned > 0 && (
            <p className="mt-1 text-nyte-gold">
              +{initialOrder.nytecoin_earned} NYTECoin earned on this order.
            </p>
          )}
        </div>
      )}

      {status !== "ready" && status !== "fulfilled" && !isCanceled && (
        <p className="mt-8 text-xs leading-relaxed text-nyte-muted">
          Status updates live — no need to refresh.
        </p>
      )}

      {isCanceled && (
        <p className="mt-6 text-xs text-nyte-muted">This order was canceled.</p>
      )}
    </Card>
  );
}
