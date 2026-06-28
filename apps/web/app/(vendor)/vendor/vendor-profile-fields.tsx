"use client";

import type { Tier, VendorCategory } from "@nyte/shared";
import { TIERS, VENDOR_CATEGORIES } from "@nyte/shared";
import { TIER_LABELS } from "@/components/ui/tier";

const DAYS = [
  ["mon", "Monday"],
  ["tue", "Tuesday"],
  ["wed", "Wednesday"],
  ["thu", "Thursday"],
  ["fri", "Friday"],
  ["sat", "Saturday"],
  ["sun", "Sunday"],
] as const;

const CATEGORY_LABELS: Record<VendorCategory, string> = {
  nightlife: "Nightlife",
  restaurant: "Restaurant",
  hotel: "Hotel",
  beauty: "Beauty & Barber",
  transportation: "Transportation",
  events: "Events",
};

export type DayHours = { open?: string; close?: string; closed?: boolean };
export type Hours = Record<string, DayHours>;

const inputClass =
  "mt-1 w-full rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite placeholder:text-nyte-muted focus:border-nyte-gold focus:outline-none";

export function VendorProfileFields({
  name,
  setName,
  category,
  setCategory,
  tierEligibility,
  setTierEligibility,
  hours,
  setHours,
  lat,
  setLat,
  lng,
  setLng,
}: {
  name: string;
  setName: (v: string) => void;
  category: VendorCategory | "";
  setCategory: (v: VendorCategory | "") => void;
  tierEligibility: Tier[];
  setTierEligibility: (v: Tier[]) => void;
  hours: Hours;
  setHours: (v: Hours) => void;
  lat: string;
  setLat: (v: string) => void;
  lng: string;
  setLng: (v: string) => void;
}) {
  function toggleTier(tier: Tier) {
    setTierEligibility(
      tierEligibility.includes(tier)
        ? tierEligibility.filter((t) => t !== tier)
        : [...tierEligibility, tier]
    );
  }

  function updateDay(day: string, patch: DayHours) {
    setHours({ ...hours, [day]: { ...hours[day], ...patch } });
  }

  return (
    <div className="space-y-6">
      <label className="block">
        <span className="text-sm font-medium text-nyte-muted">Venue name</span>
        <input required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
      </label>

      <label className="block">
        <span className="text-sm font-medium text-nyte-muted">Category</span>
        <select
          required
          value={category}
          onChange={(e) => setCategory(e.target.value as VendorCategory)}
          className={inputClass}
        >
          <option value="" disabled>
            Select a category
          </option>
          {VENDOR_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABELS[c]}
            </option>
          ))}
        </select>
      </label>

      <div>
        <span className="text-sm font-medium text-nyte-muted">Tier eligibility</span>
        <div className="mt-2 flex flex-wrap gap-3">
          {TIERS.map((tier) => (
            <label key={tier} className="flex items-center gap-2 text-sm text-nyte-offwhite">
              <input
                type="checkbox"
                checked={tierEligibility.includes(tier)}
                onChange={() => toggleTier(tier)}
                className="accent-nyte-gold"
              />
              {TIER_LABELS[tier]}
            </label>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <label className="block">
          <span className="text-sm font-medium text-nyte-muted">Latitude (optional)</span>
          <input
            type="number"
            step="any"
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-nyte-muted">Longitude (optional)</span>
          <input
            type="number"
            step="any"
            value={lng}
            onChange={(e) => setLng(e.target.value)}
            className={inputClass}
          />
        </label>
      </div>

      <div>
        <span className="text-sm font-medium text-nyte-muted">Hours</span>
        <div className="mt-2 space-y-2">
          {DAYS.map(([key, label]) => {
            const day = hours[key] ?? {};
            return (
              <div key={key} className="flex items-center gap-3 text-sm">
                <span className="w-24 text-nyte-muted">{label}</span>
                <label className="flex items-center gap-1 text-xs text-nyte-muted">
                  <input
                    type="checkbox"
                    checked={day.closed ?? false}
                    onChange={(e) => updateDay(key, { closed: e.target.checked })}
                    className="accent-nyte-gold"
                  />
                  Closed
                </label>
                {!day.closed && (
                  <>
                    <input
                      type="time"
                      value={day.open ?? ""}
                      onChange={(e) => updateDay(key, { open: e.target.value })}
                      className="rounded border border-nyte-border bg-nyte-surface px-2 py-1 text-xs text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
                    />
                    <span className="text-nyte-muted">–</span>
                    <input
                      type="time"
                      value={day.close ?? ""}
                      onChange={(e) => updateDay(key, { close: e.target.value })}
                      className="rounded border border-nyte-border bg-nyte-surface px-2 py-1 text-xs text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
                    />
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
