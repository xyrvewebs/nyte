"use client";

import Link from "next/link";

export function FloatingCartBar({
  itemCount,
  total,
  vendorName,
}: {
  itemCount: number;
  total: number;
  vendorName: string | null;
}) {
  if (itemCount === 0) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 pointer-events-none px-4 pb-6 sm:px-8">
      <div className="pointer-events-auto mx-auto max-w-2xl">
        <Link
          href="/account/cart"
          className="group flex items-center justify-between gap-4 rounded-card-lg border border-nyte-gold/40 bg-nyte-surface/95 px-5 py-4 shadow-elevation-3 backdrop-blur-md transition-[border-color,box-shadow] duration-smooth ease-nyte hover:border-nyte-gold/70 hover:shadow-gold"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-nyte-gold text-xs font-bold text-black tabular-nums">
              {itemCount}
            </span>
            <span className="text-sm text-nyte-offwhite">
              {vendorName ? `From ${vendorName}` : `${itemCount} item${itemCount !== 1 ? "s" : ""}`}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-display text-base text-nyte-gold tabular-nums">
              ${total.toFixed(2)}
            </span>
            <span className="text-sm font-medium text-nyte-gold/75 transition-colors duration-snap group-hover:text-nyte-gold">
              View cart &rarr;
            </span>
          </div>
        </Link>
      </div>
    </div>
  );
}
