"use client";

import { useState } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { NoticeCard } from "@/components/marketing/notice-card";
import { TicketIcon, StorefrontIcon, ShoppingBagIcon } from "@/components/icons/marketing-icons";
import { AccordionApp, type AccordionItemData } from "@/components/watermelon/card-split-accordion";
import { usePackage } from "../package-context";
import { FlowSteps } from "../flow-steps";

const TYPE_ICON = {
  event: TicketIcon,
  store: StorefrontIcon,
  product: ShoppingBagIcon,
} as const;

export default function OnTheTownCheckoutPage() {
  const { selectedItems, subtotal, clear } = usePackage();
  const [confirmed, setConfirmed] = useState(false);

  if (confirmed) {
    return (
      <Container size="narrow" className="py-24 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-nyte-gold/40 bg-nyte-gold/10">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7 text-nyte-gold" aria-hidden="true">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </div>
        <h1 className="mt-6 font-display text-2xl text-nyte-offwhite">Package confirmed</h1>
        <p className="mt-2 text-sm text-nyte-muted">
          This is a UAT demo checkout — no payment was processed and nothing was booked.
        </p>
        <Link
          href="/on-the-town"
          className="mt-8 inline-block rounded-chip border border-nyte-gold/50 bg-nyte-gold/10 px-6 py-2.5 text-sm font-medium text-nyte-gold transition-colors duration-snap hover:bg-nyte-gold/20"
        >
          Start a new package
        </Link>
      </Container>
    );
  }

  if (selectedItems.length === 0) {
    return (
      <Container size="narrow" className="py-16 text-center">
        <p className="font-display text-lg text-nyte-offwhite">Nothing to check out yet</p>
        <p className="mt-2 text-sm text-nyte-muted">Build a package first.</p>
        <Link
          href="/on-the-town"
          className="mt-6 inline-block rounded-chip border border-nyte-gold/50 bg-nyte-gold/10 px-6 py-2.5 text-sm font-medium text-nyte-gold transition-colors duration-snap hover:bg-nyte-gold/20"
        >
          Start browsing
        </Link>
      </Container>
    );
  }

  const accordionItems: AccordionItemData[] = selectedItems.map((item, i) => {
    const Icon = TYPE_ICON[item.type];
    return {
      id: i + 1,
      title: `${item.name} — $${item.displayPrice.toFixed(2)}`,
      icon: <Icon className="h-4 w-4 text-nyte-gold" />,
      content: `${item.description} ${item.meta}`,
    };
  });

  return (
    <Container size="narrow" className="py-16">
      <FlowSteps current="/on-the-town/checkout" />

      <h1 className="mt-8 font-display text-3xl text-nyte-offwhite">Checkout</h1>

      <div className="mt-6">
        <NoticeCard title="Demo checkout">
          <p>
            This screen is UI-only for the MVP UAT — reviewing it confirms the flow reaches
            checkout with the right items, but no live payment is processed here.
          </p>
        </NoticeCard>
      </div>

      <div className="mt-8">
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-nyte-muted">
          Package details
        </p>
        <div className="rounded-card-lg border border-nyte-border bg-nyte-surface">
          <AccordionApp items={accordionItems} />
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between rounded-card-lg border border-nyte-border bg-nyte-surface-raised px-5 py-5">
        <span className="text-base text-nyte-muted">Total</span>
        <span className="font-display text-2xl tabular-nums text-nyte-gold">
          ${subtotal.toFixed(2)}
        </span>
      </div>

      <button
        onClick={() => {
          setConfirmed(true);
          clear();
        }}
        className="mt-8 flex w-full cursor-pointer items-center justify-center rounded-card-lg border border-nyte-gold bg-nyte-gold px-6 py-4 font-display text-base text-black transition-[background-color,box-shadow] duration-smooth ease-nyte hover:bg-nyte-gold-soft hover:shadow-gold"
      >
        Complete demo checkout
      </button>
    </Container>
  );
}
