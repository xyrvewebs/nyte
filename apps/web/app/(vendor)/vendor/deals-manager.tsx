"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Database } from "@nyte/shared";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Deal = Database["public"]["Tables"]["deals"]["Row"];
export type ClaimCounts = Record<string, { claimed: number; redeemed: number }>;

const inputClass =
  "mt-1 w-full rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite placeholder:text-nyte-muted focus:border-nyte-gold focus:outline-none";
const labelClass = "text-xs font-medium text-nyte-muted";

const EMPTY_FORM = {
  headline: "",
  originalPrice: "",
  promoPrice: "",
  inventoryCap: "",
  maxPerUser: "1",
  expiresOn: "",
  whatsIncluded: "",
  minAge: "",
  bookingRequirements: "",
  locationRestrictions: "",
};

function dealStatus(deal: Deal): { label: string; variant: "promo" | "neutral" } {
  if (new Date(deal.expires_at) <= new Date()) return { label: "Expired", variant: "neutral" };
  return deal.active ? { label: "Live", variant: "promo" } : { label: "Paused", variant: "neutral" };
}

export function DealsManager({
  deals: initialDeals,
  claimCounts,
}: {
  deals: Deal[];
  claimCounts: ClaimCounts;
}) {
  const router = useRouter();
  const [deals, setDeals] = useState(initialDeals);
  const [form, setForm] = useState(EMPTY_FORM);
  const [blackoutDates, setBlackoutDates] = useState<string[]>([]);
  const [blackoutInput, setBlackoutInput] = useState("");
  const [showForm, setShowForm] = useState(initialDeals.length === 0);
  const [submitting, setSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const set = (key: keyof typeof EMPTY_FORM) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm((f) => ({ ...f, [key]: e.target.value }));

  function addBlackout() {
    if (blackoutInput && !blackoutDates.includes(blackoutInput)) {
      setBlackoutDates([...blackoutDates, blackoutInput].sort());
    }
    setBlackoutInput("");
  }

  async function createDeal(e: React.FormEvent) {
    e.preventDefault();
    const original = Number(form.originalPrice);
    const promo = Number(form.promoPrice);
    if (!(promo < original)) {
      setError("Promo price must be less than the original price");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/deals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headline: form.headline,
          original_price: original,
          promo_price: promo,
          inventory_cap: form.inventoryCap ? Number(form.inventoryCap) : null,
          max_per_user: Number(form.maxPerUser),
          // End of the chosen day, in the vendor's local time.
          expires_at: new Date(`${form.expiresOn}T23:59:59`).toISOString(),
          whats_included: form.whatsIncluded
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          blackout_dates: blackoutDates,
          min_age: form.minAge ? Number(form.minAge) : null,
          booking_requirements: form.bookingRequirements || undefined,
          location_restrictions: form.locationRestrictions || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not create deal");
      setDeals((prev) => [data.deal, ...prev]);
      setForm(EMPTY_FORM);
      setBlackoutDates([]);
      setShowForm(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create deal");
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleActive(deal: Deal) {
    setTogglingId(deal.id);
    setError(null);
    try {
      const res = await fetch("/api/deals", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deal_id: deal.id, active: !deal.active }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not update deal");
      setDeals((prev) => prev.map((d) => (d.id === deal.id ? { ...d, active: !d.active } : d)));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update deal");
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg text-nyte-offwhite">Deals</h2>
        {!showForm && (
          <Button size="sm" variant="ghost" onClick={() => setShowForm(true)}>
            New deal
          </Button>
        )}
      </div>
      <p className="mt-1 text-sm text-nyte-muted">
        Members claim deals on NYTE and pay you directly at your venue.
      </p>

      {deals.length > 0 && (
        <ul className="mt-6 divide-y divide-nyte-border">
          {deals.map((deal) => {
            const status = dealStatus(deal);
            const expired = status.label === "Expired";
            return (
              <li key={deal.id} className="flex items-start justify-between gap-4 py-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge variant={status.variant}>{status.label}</Badge>
                    <span className="text-sm text-nyte-gold">${deal.promo_price.toFixed(2)}</span>
                    <span className="text-xs text-nyte-muted line-through">
                      ${deal.original_price.toFixed(2)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-nyte-offwhite">{deal.headline}</p>
                  <p className="mt-1 text-xs text-nyte-muted">
                    {claimCounts[deal.id]?.claimed ?? 0}
                    {deal.inventory_cap ? ` of ${deal.inventory_cap}` : ""} claimed ·{" "}
                    {claimCounts[deal.id]?.redeemed ?? 0} redeemed ·{" "}
                    {deal.max_per_user} per member · ends{" "}
                    {new Date(deal.expires_at).toLocaleDateString()}
                  </p>
                </div>
                {!expired && (
                  <button
                    onClick={() => toggleActive(deal)}
                    disabled={togglingId === deal.id}
                    className="flex-shrink-0 text-xs text-nyte-muted hover:text-nyte-gold disabled:opacity-50"
                  >
                    {togglingId === deal.id ? "..." : deal.active ? "Pause" : "Resume"}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {error && !showForm && <p className="mt-4 text-sm text-red-400">{error}</p>}

      {showForm && (
        <form onSubmit={createDeal} className="mt-6 space-y-5 border-t border-nyte-border pt-6">
          <label className="block">
            <span className={labelClass}>Headline</span>
            <input
              required
              maxLength={80}
              value={form.headline}
              onChange={set("headline")}
              placeholder="e.g. 2 signature cocktails + small plate"
              className={inputClass}
            />
            <span className="mt-1 block text-right text-xs text-nyte-muted">
              {form.headline.length}/80
            </span>
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={labelClass}>Regular price ($)</span>
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={form.originalPrice}
                onChange={set("originalPrice")}
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className={labelClass}>NYTE deal price ($)</span>
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={form.promoPrice}
                onChange={set("promoPrice")}
                className={inputClass}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className={labelClass}>Total vouchers</span>
              <input
                type="number"
                min="1"
                step="1"
                value={form.inventoryCap}
                onChange={set("inventoryCap")}
                placeholder="Unlimited"
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className={labelClass}>Limit per member</span>
              <select value={form.maxPerUser} onChange={set("maxPerUser")} className={inputClass}>
                {[1, 2, 3, 4, 5, 10].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className={labelClass}>Ends on</span>
              <input
                required
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                value={form.expiresOn}
                onChange={set("expiresOn")}
                className={inputClass}
              />
            </label>
          </div>

          <label className="block">
            <span className={labelClass}>What&apos;s included (one per line)</span>
            <textarea
              rows={3}
              value={form.whatsIncluded}
              onChange={set("whatsIncluded")}
              className={inputClass}
            />
          </label>

          <fieldset className="space-y-4 rounded border border-nyte-border p-4">
            <legend className="px-1 text-xs font-medium text-nyte-muted">Fine print (optional)</legend>

            <div>
              <span className={labelClass}>Blackout dates</span>
              <div className="mt-1 flex gap-2">
                <input
                  type="date"
                  value={blackoutInput}
                  onChange={(e) => setBlackoutInput(e.target.value)}
                  className={inputClass + " mt-0"}
                />
                <Button type="button" size="sm" variant="ghost" onClick={addBlackout}>
                  Add
                </Button>
              </div>
              {blackoutDates.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {blackoutDates.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setBlackoutDates(blackoutDates.filter((x) => x !== d))}
                      className="rounded-full border border-nyte-border px-3 py-1 text-xs text-nyte-offwhite hover:border-red-400"
                      aria-label={`Remove blackout date ${d}`}
                    >
                      {d} ×
                    </button>
                  ))}
                </div>
              )}
            </div>

            <label className="block">
              <span className={`${labelClass} block`}>Minimum age</span>
              <input
                type="number"
                min="1"
                max="99"
                step="1"
                value={form.minAge}
                onChange={set("minAge")}
                placeholder="None"
                className={inputClass + " sm:w-32"}
              />
            </label>

            <label className="block">
              <span className={labelClass}>Booking requirements</span>
              <textarea
                rows={2}
                maxLength={500}
                value={form.bookingRequirements}
                onChange={set("bookingRequirements")}
                placeholder="e.g. Reserve 24 hours ahead"
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className={labelClass}>Location restrictions</span>
              <textarea
                rows={2}
                maxLength={500}
                value={form.locationRestrictions}
                onChange={set("locationRestrictions")}
                placeholder="e.g. Valid at the Fifth Ave location only"
                className={inputClass}
              />
            </label>
          </fieldset>

          <p className="text-xs text-nyte-muted">
            Terms can&apos;t be edited once published — pause a deal and create a new one to change
            them.
          </p>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <div className="flex gap-3">
            <Button type="submit" size="sm" disabled={submitting}>
              {submitting ? "Publishing..." : "Publish deal"}
            </Button>
            {deals.length > 0 && (
              <Button type="button" size="sm" variant="ghost" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      )}
    </Card>
  );
}
