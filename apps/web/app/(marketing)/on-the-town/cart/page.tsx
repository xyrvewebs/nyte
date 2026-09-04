"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { TicketIcon, StorefrontIcon, ShoppingBagIcon } from "@/components/icons/marketing-icons";
import { CATALOG_ITEMS, TYPE_LABEL, UPSELL } from "../data";
import { usePackage } from "../package-context";
import { FlowSteps } from "../flow-steps";

const TYPE_ICON = {
  event: TicketIcon,
  store: StorefrontIcon,
  product: ShoppingBagIcon,
} as const;

export default function OnTheTownCartPage() {
  const router = useRouter();
  const { selectedItems, subtotal, remove, addUpsell, isSelected } = usePackage();
  const [confirming, setConfirming] = useState(false);

  const upsellItem = CATALOG_ITEMS.find((item) => item.id === UPSELL.itemId);
  const showUpsell = upsellItem && !isSelected(UPSELL.itemId);

  if (selectedItems.length === 0) {
    return (
      <Container size="narrow" className="py-16">
        <FlowSteps current="/on-the-town/cart" />
        <div className="flex flex-col items-center gap-6 py-20 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-nyte-border bg-nyte-surface-raised">
            <ShoppingBagIcon className="h-7 w-7 text-nyte-muted" />
          </div>
          <div>
            <p className="font-display text-lg text-nyte-offwhite">Your package is empty</p>
            <p className="mt-1 text-sm text-nyte-muted">
              Browse the event, store, and product to build one
            </p>
          </div>
          <Link
            href="/on-the-town"
            className="rounded-chip border border-nyte-gold/50 bg-nyte-gold/10 px-6 py-2.5 text-sm font-medium text-nyte-gold transition-colors duration-snap hover:bg-nyte-gold/20"
          >
            Start browsing
          </Link>
        </div>
      </Container>
    );
  }

  return (
    <Container size="narrow" className="py-16">
      <FlowSteps current="/on-the-town/cart" />

      <h1 className="mt-8 font-display text-3xl text-nyte-offwhite">Your package</h1>
      <p className="mt-1 text-sm text-nyte-muted">
        A mix of {selectedItems.map((i) => TYPE_LABEL[i.type].toLowerCase()).join(", ")} — edit
        freely before checkout.
      </p>

      <div className="mt-10 overflow-hidden rounded-card-lg border border-nyte-border bg-nyte-surface">
        {selectedItems.map((item, i) => {
          const Icon = TYPE_ICON[item.type];
          return (
            <div
              key={item.id}
              className={`flex items-center gap-4 px-5 py-4 ${
                i < selectedItems.length - 1 ? "border-b border-nyte-border/60" : ""
              }`}
            >
              <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-card bg-nyte-surface-raised text-nyte-gold">
                <Icon className="h-5 w-5" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-medium text-nyte-offwhite">{item.name}</p>
                  <Badge variant="neutral" className="flex-shrink-0">
                    {TYPE_LABEL[item.type]}
                  </Badge>
                  {item.promo && (
                    <Badge variant="promo" className="flex-shrink-0">
                      Promo
                    </Badge>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-nyte-muted">{item.meta}</p>
              </div>

              <div className="flex flex-shrink-0 flex-col items-end gap-1.5">
                <span className="font-display text-base tabular-nums text-nyte-gold">
                  ${item.displayPrice.toFixed(2)}
                </span>
                <button
                  onClick={() => remove(item.id)}
                  aria-label={`Remove ${item.name}`}
                  className="cursor-pointer text-[11px] text-nyte-muted/60 transition-colors duration-snap hover:text-red-400"
                >
                  Remove
                </button>
              </div>
            </div>
          );
        })}

        <div className="border-t border-nyte-border/60 bg-nyte-surface-raised px-5 py-5">
          <div className="flex items-center justify-between">
            <span className="text-base text-nyte-muted">Total</span>
            <span className="font-display text-2xl tabular-nums text-nyte-gold">
              ${subtotal.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {showUpsell && (
        <div className="mt-6 flex items-center justify-between gap-4 rounded-card-lg border border-nyte-gold/30 bg-nyte-gold/8 px-5 py-4">
          <p className="text-sm text-nyte-offwhite">
            Add <span className="font-medium">{upsellItem.name}</span> for additional{" "}
            <span className="font-medium text-nyte-gold">${UPSELL.promoPrice.toFixed(2)}</span>
          </p>
          <button
            onClick={addUpsell}
            className="flex-shrink-0 cursor-pointer rounded-chip border border-nyte-gold/50 bg-nyte-gold/10 px-4 py-2 text-xs font-medium text-nyte-gold transition-colors duration-snap hover:bg-nyte-gold/20"
          >
            Add for ${UPSELL.promoPrice}
          </button>
        </div>
      )}

      <div className="mt-8">
        {confirming ? (
          <div className="rounded-card-lg border border-nyte-border bg-nyte-surface-raised px-5 py-5">
            <p className="text-sm text-nyte-offwhite">
              Proceed to checkout with these items? This is a demo — no payment will be charged.
            </p>
            <div className="mt-4 flex gap-3">
              <button
                onClick={() => setConfirming(false)}
                className="cursor-pointer rounded-chip border border-nyte-border px-5 py-2 text-sm text-nyte-muted transition-colors duration-snap hover:border-nyte-gold/40 hover:text-nyte-offwhite"
              >
                No, keep editing
              </button>
              <button
                onClick={() => router.push("/on-the-town/checkout")}
                className="cursor-pointer rounded-chip border border-nyte-gold bg-nyte-gold px-5 py-2 text-sm font-medium text-black transition-colors duration-snap hover:bg-nyte-gold-soft"
              >
                Yes, proceed
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            className="group flex w-full cursor-pointer items-center justify-between rounded-card-lg border border-nyte-gold/50 bg-nyte-gold/10 px-6 py-4 transition-[border-color,background-color,box-shadow] duration-smooth ease-nyte hover:border-nyte-gold/80 hover:bg-nyte-gold/18 hover:shadow-gold"
          >
            <span className="font-display text-base text-nyte-gold">Proceed to checkout</span>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-nyte-gold/70 transition-transform duration-snap group-hover:translate-x-0.5" aria-hidden="true">
              <path d="M6 4l4 4-4 4" />
            </svg>
          </button>
        )}
      </div>
    </Container>
  );
}
