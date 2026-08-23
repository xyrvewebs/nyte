"use client";

import Link from "next/link";
import { usePackage } from "./package-context";

export function PackageBar() {
  const { selectedItems, subtotal } = usePackage();

  if (selectedItems.length === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-nyte-gold/30 bg-nyte-surface/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <p className="text-sm text-nyte-offwhite">
          <span className="font-display text-nyte-gold">{selectedItems.length}</span>{" "}
          {selectedItems.length === 1 ? "item" : "items"} selected ·{" "}
          <span className="tabular-nums">${subtotal.toFixed(2)}</span>
        </p>
        <Link
          href="/on-the-town/cart"
          className="rounded-chip bg-nyte-gold px-6 py-2.5 text-sm font-medium text-black transition-[background-color] duration-snap hover:bg-nyte-gold-soft"
        >
          Build my package
        </Link>
      </div>
    </div>
  );
}
