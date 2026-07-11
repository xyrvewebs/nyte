"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";

export function OrderConfirmedBanner({ recipientName }: { recipientName: string | null }) {
  const [visible, setVisible] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  if (!visible) return null;

  return (
    <div className="mb-6 overflow-hidden rounded-card-lg border border-nyte-gold/35 bg-nyte-gold/8 px-5 py-5 animate-fade-up">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border border-nyte-gold/40 bg-nyte-gold/15">
            <svg viewBox="0 0 16 16" fill="currentColor" className="h-4 w-4 text-nyte-gold" aria-hidden="true">
              <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm3.35 5.65a.75.75 0 0 1 0 1.06l-3.5 3.5a.75.75 0 0 1-1.06 0l-1.5-1.5a.75.75 0 1 1 1.06-1.06L7.5 9.69l2.97-2.97a.75.75 0 0 1 1.06-.07z" />
            </svg>
          </div>
          <div>
            <p className="font-display text-base text-nyte-gold">Gift order confirmed!</p>
            <p className="mt-0.5 text-sm text-nyte-muted">
              {recipientName
                ? `Payment received. Share this page with ${recipientName} so they can pick up their order.`
                : "Payment received. Share this page with the recipient so they can pick up their order."}
            </p>
            <Link
              href="/account/orders"
              className="mt-3 inline-flex items-center gap-1 text-xs text-nyte-gold hover:underline"
            >
              View all orders &rarr;
            </Link>
          </div>
        </div>
        <button
          onClick={() => setVisible(false)}
          aria-label="Dismiss"
          className="flex-shrink-0 text-nyte-muted transition-colors duration-snap hover:text-nyte-offwhite"
        >
          <svg viewBox="0 0 16 16" fill="currentColor" className="h-4 w-4" aria-hidden="true">
            <path d="M4.293 4.293a1 1 0 0 1 1.414 0L8 6.586l2.293-2.293a1 1 0 1 1 1.414 1.414L9.414 8l2.293 2.293a1 1 0 0 1-1.414 1.414L8 9.414l-2.293 2.293a1 1 0 0 1-1.414-1.414L6.586 8 4.293 5.707a1 1 0 0 1 0-1.414z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
