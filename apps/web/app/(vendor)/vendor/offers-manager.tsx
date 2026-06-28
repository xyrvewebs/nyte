"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Database, Tier } from "@nyte/shared";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Offer = Database["public"]["Tables"]["vendor_offers"]["Row"];

const TIERS: Tier[] = ["silver", "gold", "platinum", "diamond"];

function describeOffer(offer: Offer) {
  const amount = offer.type === "pct" ? `${offer.value}% off` : `$${offer.value} off`;
  const tier = offer.tier_target ? ` for ${offer.tier_target}` : " for all tiers";
  return `${amount}${tier}`;
}

export function OffersManager({ offers: initialOffers }: { offers: Offer[] }) {
  const router = useRouter();
  const [offers, setOffers] = useState(initialOffers);
  const [type, setType] = useState<"pct" | "fixed">("pct");
  const [value, setValue] = useState("");
  const [tierTarget, setTierTarget] = useState<Tier | "">("");
  const [activeFrom, setActiveFrom] = useState("");
  const [activeTo, setActiveTo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function createOffer(e: React.FormEvent) {
    e.preventDefault();
    if (!value || Number(value) <= 0) {
      setError("Enter a positive value");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/vendor-offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          value: Number(value),
          tier_target: tierTarget || undefined,
          active_from: activeFrom ? new Date(activeFrom).toISOString() : undefined,
          active_to: activeTo ? new Date(activeTo).toISOString() : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not create offer");
      setOffers((prev) => [data.offer, ...prev]);
      setValue("");
      setTierTarget("");
      setActiveFrom("");
      setActiveTo("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create offer");
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteOffer(offerId: string) {
    setDeletingId(offerId);
    setError(null);
    try {
      const res = await fetch("/api/vendor-offers", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offer_id: offerId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not delete offer");
      setOffers((prev) => prev.filter((o) => o.id !== offerId));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete offer");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <Card>
      <h2 className="font-display text-lg text-nyte-offwhite">Offers</h2>

      {offers.length === 0 ? (
        <p className="mt-2 text-sm text-nyte-muted">No active offers.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {offers.map((offer) => (
            <li key={offer.id} className="flex items-center justify-between text-sm">
              <span className="text-nyte-offwhite">{describeOffer(offer)}</span>
              <button
                onClick={() => deleteOffer(offer.id)}
                disabled={deletingId === offer.id}
                className="text-xs text-nyte-muted hover:text-red-400"
              >
                {deletingId === offer.id ? "Removing..." : "Remove"}
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={createOffer} className="mt-6 space-y-3 border-t border-nyte-border pt-4">
        <div className="flex gap-3">
          <select
            value={type}
            onChange={(e) => setType(e.target.value as "pct" | "fixed")}
            className="rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
          >
            <option value="pct">% off</option>
            <option value="fixed">$ off</option>
          </select>
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="Value"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-24 rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
          />
          <select
            value={tierTarget}
            onChange={(e) => setTierTarget(e.target.value as Tier | "")}
            className="flex-1 rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
          >
            <option value="">All tiers</option>
            {TIERS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-3">
          <label className="flex-1">
            <span className="text-xs text-nyte-muted">Active from (optional)</span>
            <input
              type="date"
              value={activeFrom}
              onChange={(e) => setActiveFrom(e.target.value)}
              className="mt-1 w-full rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
            />
          </label>
          <label className="flex-1">
            <span className="text-xs text-nyte-muted">Active to (optional)</span>
            <input
              type="date"
              value={activeTo}
              onChange={(e) => setActiveTo(e.target.value)}
              className="mt-1 w-full rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
            />
          </label>
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <Button size="sm" type="submit" disabled={submitting}>
          {submitting ? "Adding..." : "Add offer"}
        </Button>
      </form>
    </Card>
  );
}
