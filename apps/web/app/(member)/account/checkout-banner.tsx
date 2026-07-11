"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export function CheckoutBanner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const status = searchParams.get("checkout");
  const [visible, setVisible] = useState(status === "success" || status === "canceled");

  useEffect(() => {
    if (!visible) return;
    // Auto-dismiss after 8s then clean the param from the URL
    const timer = setTimeout(() => dismiss(), 8000);
    return () => clearTimeout(timer);
  });

  function dismiss() {
    setVisible(false);
    const params = new URLSearchParams(searchParams.toString());
    params.delete("checkout");
    const qs = params.toString();
    router.replace(`/account${qs ? `?${qs}` : ""}`, { scroll: false });
  }

  if (!visible) return null;

  if (status === "canceled") {
    return (
      <div className="mb-8 flex items-start justify-between gap-4 rounded-card border border-nyte-border bg-nyte-surface px-5 py-4">
        <p className="text-sm text-nyte-muted">
          Checkout was canceled — your card was not charged. Choose a plan whenever you&apos;re ready.
        </p>
        <button
          onClick={dismiss}
          aria-label="Dismiss"
          className="flex-shrink-0 text-nyte-muted transition-colors hover:text-nyte-offwhite"
        >
          <svg viewBox="0 0 16 16" fill="currentColor" className="h-4 w-4" aria-hidden="true">
            <path d="M4.293 4.293a1 1 0 0 1 1.414 0L8 6.586l2.293-2.293a1 1 0 1 1 1.414 1.414L9.414 8l2.293 2.293a1 1 0 0 1-1.414 1.414L8 9.414l-2.293 2.293a1 1 0 0 1-1.414-1.414L6.586 8 4.293 5.707a1 1 0 0 1 0-1.414z"/>
          </svg>
        </button>
      </div>
    );
  }

  return (
    <div className="mb-8 flex items-start justify-between gap-4 rounded-card border border-nyte-gold/30 bg-nyte-gold/8 px-5 py-4">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border border-nyte-gold/40 bg-nyte-gold/15">
          <svg viewBox="0 0 16 16" fill="currentColor" className="h-4 w-4 text-nyte-gold" aria-hidden="true">
            <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm3.35 5.65a.75.75 0 0 1 0 1.06l-3.5 3.5a.75.75 0 0 1-1.06 0l-1.5-1.5a.75.75 0 1 1 1.06-1.06L7.5 9.69l2.97-2.97a.75.75 0 0 1 1.06-.07z"/>
          </svg>
        </div>
        <div>
          <p className="text-sm font-medium text-nyte-gold">Welcome to NYTE.</p>
          <p className="text-sm text-nyte-muted">Your membership is active — explore the shop, earn coins, and give your first night out.</p>
        </div>
      </div>
      <button
        onClick={dismiss}
        aria-label="Dismiss"
        className="flex-shrink-0 text-nyte-muted transition-colors hover:text-nyte-offwhite"
      >
        <svg viewBox="0 0 16 16" fill="currentColor" className="h-4 w-4" aria-hidden="true">
          <path d="M4.293 4.293a1 1 0 0 1 1.414 0L8 6.586l2.293-2.293a1 1 0 1 1 1.414 1.414L9.414 8l2.293 2.293a1 1 0 0 1-1.414 1.414L8 9.414l-2.293 2.293a1 1 0 0 1-1.414-1.414L6.586 8 4.293 5.707a1 1 0 0 1 0-1.414z"/>
        </svg>
      </button>
    </div>
  );
}
