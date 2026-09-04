"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { isDemoClient, DEMO_NOTICE } from "@/lib/demo/client";

type CartRow = {
  id: string;
  quantity: number;
  store_items: { id: string; vendor_id: string; name: string; price: number } | null;
};

function itemPhotoUrl(itemId: string) {
  return `https://picsum.photos/seed/nyte-item-${itemId.slice(0, 12)}/80/80`;
}

export function CartView({ rows }: { rows: CartRow[] }) {
  const router = useRouter();
  const [supabase] = useState(() => createClient());
  const [busyId, setBusyId] = useState<string | null>(null);
  const [isGift, setIsGift] = useState(false);
  const [recipientName, setRecipientName] = useState("");
  const [recipientContact, setRecipientContact] = useState("");
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validRows = rows.filter((r) => r.store_items !== null);
  const hasInvalidRows = rows.length !== validRows.length;
  const subtotal = validRows.reduce((sum, r) => sum + r.store_items!.price * r.quantity, 0);

  async function changeQty(row: CartRow, delta: number) {
    if (!row.store_items) return;
    // Writes go straight to Supabase here rather than through /api, so the
    // middleware's demo guard doesn't cover them — check directly.
    if (isDemoClient()) {
      setError(DEMO_NOTICE);
      return;
    }
    const next = row.quantity + delta;
    setBusyId(row.id);
    try {
      if (next <= 0) {
        await supabase.from("cart_items").delete().eq("id", row.id);
      } else {
        await supabase.from("cart_items").update({ quantity: next }).eq("id", row.id);
      }
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function removeRow(id: string) {
    if (isDemoClient()) {
      setError(DEMO_NOTICE);
      return;
    }
    setBusyId(id);
    try {
      await supabase.from("cart_items").delete().eq("id", id);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function checkout() {
    if (isGift && (!recipientName.trim() || !recipientContact.trim())) {
      setError("Enter the recipient's name and phone or email");
      return;
    }
    setCheckingOut(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          is_gift: isGift,
          recipient_name: isGift ? recipientName.trim() : undefined,
          recipient_contact: isGift ? recipientContact.trim() : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Checkout failed");
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
      setCheckingOut(false);
    }
  }

  // ── Empty state ────────────────────────────────────────────────────────────
  if (validRows.length === 0) {
    return (
      <div className="flex flex-col items-center gap-6 py-20 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full border border-nyte-border bg-nyte-surface-raised">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7 text-nyte-muted" aria-hidden="true">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
            <path d="M3 6h18" />
            <path d="M16 10a4 4 0 01-8 0" />
          </svg>
        </div>
        <div>
          <p className="font-display text-lg text-nyte-offwhite">Your cart is empty</p>
          <p className="mt-1 text-sm text-nyte-muted">Browse the shop to add items</p>
        </div>
        <Link
          href="/account/shop"
          className="rounded-chip border border-nyte-gold/50 bg-nyte-gold/10 px-6 py-2.5 text-sm font-medium text-nyte-gold transition-colors duration-snap hover:bg-nyte-gold/20"
        >
          Browse the shop
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── Unavailable items notice ─────────────────────────────────────── */}
      {hasInvalidRows && (
        <div className="rounded-card border border-red-500/30 bg-red-500/8 px-5 py-4">
          <p className="text-sm text-red-400">
            One or more items are no longer available and were removed from your total.
          </p>
        </div>
      )}

      {/* ── Item list ────────────────────────────────────────────────────── */}
      <div className="overflow-hidden rounded-card-lg border border-nyte-border bg-nyte-surface">
        {validRows.map((row, i) => {
          const item = row.store_items!;
          const lineTotal = item.price * row.quantity;
          const busy = busyId === row.id;

          return (
            <div
              key={row.id}
              className={`flex items-center gap-4 px-5 py-4 ${i < validRows.length - 1 ? "border-b border-nyte-border/60" : ""}`}
            >
              {/* Thumbnail */}
              <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-card bg-nyte-surface-raised">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={itemPhotoUrl(item.id)}
                  alt=""
                  aria-hidden="true"
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Name + unit price */}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-nyte-offwhite">{item.name}</p>
                <p className="mt-0.5 text-xs text-nyte-muted">${item.price.toFixed(2)} each</p>
              </div>

              {/* Quantity stepper */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => changeQty(row, -1)}
                  disabled={busy}
                  aria-label="Remove one"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-nyte-border text-sm text-nyte-muted transition-[border-color,color] duration-snap hover:border-nyte-gold hover:text-nyte-gold disabled:cursor-not-allowed disabled:opacity-40"
                >
                  −
                </button>
                <span className="w-5 text-center text-sm tabular-nums text-nyte-offwhite">
                  {busy ? (
                    <span className="inline-block h-1 w-1 rounded-full bg-nyte-muted animate-pulse" />
                  ) : (
                    row.quantity
                  )}
                </span>
                <button
                  onClick={() => changeQty(row, +1)}
                  disabled={busy}
                  aria-label="Add one more"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-nyte-gold bg-nyte-gold/10 text-sm text-nyte-gold transition-[background-color] duration-snap hover:bg-nyte-gold/20 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  +
                </button>
              </div>

              {/* Line total + remove */}
              <div className="flex flex-shrink-0 flex-col items-end gap-1.5">
                <span className="font-display text-base tabular-nums text-nyte-gold">
                  ${lineTotal.toFixed(2)}
                </span>
                <button
                  onClick={() => removeRow(row.id)}
                  disabled={busy}
                  className="cursor-pointer text-[11px] text-nyte-muted/60 transition-colors duration-snap hover:text-red-400 disabled:opacity-40"
                >
                  Remove
                </button>
              </div>
            </div>
          );
        })}

        {/* Order summary */}
        <div className="border-t border-nyte-border/60 bg-nyte-surface-raised px-5 py-5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-nyte-muted">Subtotal</span>
            <span className="tabular-nums text-nyte-offwhite">${subtotal.toFixed(2)}</span>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-base text-nyte-muted">Total</span>
            <span className="font-display text-2xl tabular-nums text-nyte-gold">
              ${subtotal.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* ── Gift section ─────────────────────────────────────────────────── */}
      <div className="overflow-hidden rounded-card-lg border border-nyte-border bg-nyte-surface">
        <label className="flex cursor-pointer items-center gap-3 px-5 py-4">
          <div className="relative flex-shrink-0">
            <input
              type="checkbox"
              checked={isGift}
              onChange={(e) => setIsGift(e.target.checked)}
              className="peer sr-only"
            />
            <div className="flex h-5 w-5 items-center justify-center rounded border border-nyte-border bg-nyte-surface-raised transition-[border-color,background-color] duration-snap peer-checked:border-nyte-gold/70 peer-checked:bg-nyte-gold/15">
              {isGift && (
                <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3 text-nyte-gold" aria-hidden="true">
                  <path d="M2 6l2.5 2.5L10 3" />
                </svg>
              )}
            </div>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-nyte-offwhite">Send as a gift</p>
            <p className="text-xs text-nyte-muted">The recipient gets a link to redeem this order</p>
          </div>
          <div className="ml-auto flex-shrink-0">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-nyte-muted" aria-hidden="true">
              <path d="M20 12v10H4V12" />
              <path d="M22 7H2v5h20V7z" />
              <path d="M12 22V7" />
              <path d="M12 7H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7z" />
              <path d="M12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z" />
            </svg>
          </div>
        </label>

        {isGift && (
          <div className="border-t border-nyte-border/60 px-5 pb-5 pt-4 space-y-3">
            <div>
              <label className="mb-1.5 block text-xs text-nyte-muted">Recipient&apos;s name</label>
              <input
                type="text"
                placeholder="Jane Doe"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="w-full rounded-card border border-nyte-border bg-nyte-surface px-4 py-2.5 text-sm text-nyte-offwhite placeholder:text-nyte-muted/60 focus:border-nyte-gold/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-nyte-muted">Phone or email</label>
              <input
                type="text"
                placeholder="+1 555 000 0000 or name@example.com"
                value={recipientContact}
                onChange={(e) => setRecipientContact(e.target.value)}
                className="w-full rounded-card border border-nyte-border bg-nyte-surface px-4 py-2.5 text-sm text-nyte-offwhite placeholder:text-nyte-muted/60 focus:border-nyte-gold/60 focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* ── Error ────────────────────────────────────────────────────────── */}
      {error && (
        <p className="rounded-card border border-red-500/30 bg-red-500/8 px-4 py-3 text-sm text-red-400">
          {error}
        </p>
      )}

      {/* ── Checkout button ───────────────────────────────────────────────── */}
      <button
        onClick={checkout}
        disabled={checkingOut || validRows.length === 0}
        className="group flex w-full cursor-pointer items-center justify-between rounded-card-lg border border-nyte-gold/50 bg-nyte-gold/10 px-6 py-4 transition-[border-color,background-color,box-shadow] duration-smooth ease-nyte hover:border-nyte-gold/80 hover:bg-nyte-gold/18 hover:shadow-gold disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="font-display text-base text-nyte-gold">
          {checkingOut ? "Redirecting to checkout…" : "Place order"}
        </span>
        <div className="flex items-center gap-3">
          <span className="font-display text-lg tabular-nums text-nyte-gold">
            ${subtotal.toFixed(2)}
          </span>
          {!checkingOut && (
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-nyte-gold/70 transition-transform duration-snap group-hover:translate-x-0.5" aria-hidden="true">
              <path d="M6 4l4 4-4 4" />
            </svg>
          )}
        </div>
      </button>
    </div>
  );
}
