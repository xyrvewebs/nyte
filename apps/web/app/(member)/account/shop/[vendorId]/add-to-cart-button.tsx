"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function AddToCartButton({
  itemId,
  initialQuantity,
  conflictVendorName,
  isDemoMode = false,
}: {
  itemId: string;
  /** Quantity already in cart for this exact item. 0 if not in cart. */
  initialQuantity: number;
  /** Non-null when the cart already has items from a different store. */
  conflictVendorName: string | null;
  isDemoMode?: boolean;
}) {
  const router = useRouter();
  const [supabase] = useState(() => createClient());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showConflict, setShowConflict] = useState(false);

  async function doAdd(clearFirst: boolean) {
    setError(null);
    setShowConflict(false);
    if (isDemoMode) {
      setError("Demo mode — not wired to a backend.");
      return;
    }
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not signed in");

      if (clearFirst) {
        const { error: delErr } = await supabase
          .from("cart_items")
          .delete()
          .eq("user_id", user.id);
        if (delErr) throw delErr;
      }

      // Fetch current qty then upsert — safe because cart_items has a
      // unique(user_id, store_item_id) constraint so this never duplicates.
      const { data: existing } = await supabase
        .from("cart_items")
        .select("quantity")
        .eq("user_id", user.id)
        .eq("store_item_id", itemId)
        .maybeSingle();

      const { error: upsertErr } = await supabase.from("cart_items").upsert(
        {
          user_id: user.id,
          store_item_id: itemId,
          quantity: (existing?.quantity ?? 0) + 1,
        },
        { onConflict: "user_id,store_item_id" }
      );
      if (upsertErr) throw upsertErr;

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add to cart");
    } finally {
      setLoading(false);
    }
  }

  async function decrement() {
    setError(null);
    if (isDemoMode) {
      setError("Demo mode — not wired to a backend.");
      return;
    }
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not signed in");

      // Re-fetch current quantity for correctness across tabs.
      const { data: current } = await supabase
        .from("cart_items")
        .select("quantity")
        .eq("user_id", user.id)
        .eq("store_item_id", itemId)
        .maybeSingle();

      const qty = current?.quantity ?? 0;
      if (qty <= 1) {
        const { error: delErr } = await supabase
          .from("cart_items")
          .delete()
          .eq("user_id", user.id)
          .eq("store_item_id", itemId);
        if (delErr) throw delErr;
      } else {
        const { error: updErr } = await supabase
          .from("cart_items")
          .update({ quantity: qty - 1 })
          .eq("user_id", user.id)
          .eq("store_item_id", itemId);
        if (updErr) throw updErr;
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  function handleAdd() {
    if (conflictVendorName) {
      setShowConflict(true);
    } else {
      doAdd(false);
    }
  }

  // ── Inline conflict confirmation (replaces window.confirm) ────────────────
  if (showConflict) {
    return (
      <div className="flex flex-col items-end gap-2">
        <p className="text-right text-xs leading-snug text-nyte-muted">
          Replace items from<br />
          <span className="text-nyte-offwhite">{conflictVendorName}</span>?
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => setShowConflict(false)}
            className="cursor-pointer rounded-chip border border-nyte-border px-3 py-1.5 text-xs text-nyte-muted transition-colors duration-snap hover:border-nyte-gold/40 hover:text-nyte-offwhite"
          >
            Cancel
          </button>
          <button
            onClick={() => doAdd(true)}
            disabled={loading}
            className="cursor-pointer rounded-chip border border-nyte-gold/40 bg-nyte-gold/10 px-3 py-1.5 text-xs text-nyte-gold transition-colors duration-snap hover:bg-nyte-gold/20 disabled:opacity-50"
          >
            {loading ? "..." : "Replace"}
          </button>
        </div>
        {error && <p className="text-xs text-red-400">{error}</p>}
      </div>
    );
  }

  // ── Quantity stepper (item already in cart) ───────────────────────────────
  if (initialQuantity > 0) {
    return (
      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-1">
          <button
            onClick={decrement}
            disabled={loading}
            aria-label="Remove one"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-nyte-border text-nyte-muted transition-[border-color,color] duration-snap hover:border-nyte-gold hover:text-nyte-gold disabled:cursor-not-allowed disabled:opacity-50"
          >
            −
          </button>
          <span className="w-6 text-center text-sm font-medium text-nyte-offwhite tabular-nums">
            {initialQuantity}
          </span>
          <button
            onClick={handleAdd}
            disabled={loading}
            aria-label="Add one more"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-nyte-gold bg-nyte-gold/10 text-nyte-gold transition-[background-color] duration-snap hover:bg-nyte-gold/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            +
          </button>
        </div>
        {error && <p className="text-xs text-red-400">{error}</p>}
      </div>
    );
  }

  // ── Initial add button ────────────────────────────────────────────────────
  return (
    <div className="flex flex-col items-center gap-1">
      <button
        onClick={handleAdd}
        disabled={loading}
        aria-label="Add to cart"
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-nyte-border bg-nyte-surface text-lg text-nyte-muted transition-[border-color,background-color,color] duration-snap hover:border-nyte-gold hover:bg-nyte-gold/10 hover:text-nyte-gold disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <span className="text-xs">...</span>
        ) : (
          "+"
        )}
      </button>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
