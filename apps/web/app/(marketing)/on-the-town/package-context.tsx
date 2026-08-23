"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { CATALOG_ITEMS, UPSELL, type CatalogItem } from "./data";

export type PackageLineItem = CatalogItem & { displayPrice: number; promo: boolean };

type PackageContextValue = {
  isSelected: (id: string) => boolean;
  toggle: (id: string) => void;
  remove: (id: string) => void;
  addUpsell: () => void;
  clear: () => void;
  selectedItems: PackageLineItem[];
  subtotal: number;
};

const PackageContext = createContext<PackageContextValue | null>(null);

// In-memory only, by design — this is a UAT demo flow with static content
// and a mock checkout, not a persisted cart. See CLAUDE.md: no localStorage
// without asking, and there's nothing here worth a Supabase round-trip for.
export function PackageProvider({ children }: { children: React.ReactNode }) {
  const [selected, setSelected] = useState<Record<string, { addedViaUpsell: boolean }>>({});

  const toggle = useCallback((id: string) => {
    setSelected((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = { addedViaUpsell: false };
      return next;
    });
  }, []);

  const remove = useCallback((id: string) => {
    setSelected((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const addUpsell = useCallback(() => {
    setSelected((prev) => ({ ...prev, [UPSELL.itemId]: { addedViaUpsell: true } }));
  }, []);

  const clear = useCallback(() => setSelected({}), []);

  const selectedItems = useMemo<PackageLineItem[]>(
    () =>
      CATALOG_ITEMS.filter((item) => selected[item.id]).map((item) => {
        const promo = item.id === UPSELL.itemId && selected[item.id]!.addedViaUpsell;
        return { ...item, displayPrice: promo ? UPSELL.promoPrice : item.price, promo };
      }),
    [selected]
  );

  const subtotal = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.displayPrice, 0),
    [selectedItems]
  );

  const value: PackageContextValue = {
    isSelected: (id) => Boolean(selected[id]),
    toggle,
    remove,
    addUpsell,
    clear,
    selectedItems,
    subtotal,
  };

  return <PackageContext.Provider value={value}>{children}</PackageContext.Provider>;
}

export function usePackage() {
  const ctx = useContext(PackageContext);
  if (!ctx) throw new Error("usePackage must be used within PackageProvider");
  return ctx;
}
