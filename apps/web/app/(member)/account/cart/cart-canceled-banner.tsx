"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";

export function CartCanceledBanner() {
  const [visible, setVisible] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  if (!visible) return null;

  return (
    <div className="mb-8 flex items-start justify-between gap-4 rounded-card border border-nyte-border bg-nyte-surface px-5 py-4">
      <p className="text-sm text-nyte-muted">
        Checkout was canceled — your card was not charged. Your cart is still saved.
      </p>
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
  );
}
