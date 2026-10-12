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

// Text form of the vendor business fields; addresses is one per line.
export type BusinessFields = {
  legal_name: string;
  website_url: string;
  support_phone: string;
  addresses: string;
  bio: string;
};

export function businessFieldsFrom(v?: {
  legal_name: string | null;
  website_url: string | null;
  support_phone: string | null;
  addresses: string[];
  bio: string | null;
}): BusinessFields {
  return {
    legal_name: v?.legal_name ?? "",
    website_url: v?.website_url ?? "",
    support_phone: v?.support_phone ?? "",
    addresses: (v?.addresses ?? []).join("\n"),
    bio: v?.bio ?? "",
  };
}

export function businessFieldsPayload(b: BusinessFields) {
  return {
    ...b,
    addresses: b.addresses
      .split("\n")
      .map((a) => a.trim())
      .filter(Boolean),
  };
}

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
  business,
  setBusiness,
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
  business: BusinessFields;
  setBusiness: (v: BusinessFields) => void;
}) {
  function setField(key: keyof BusinessFields, value: string) {
    setBusiness({ ...business, [key]: value });
  }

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
        <span className="text-sm font-medium text-nyte-muted">Legal business name</span>
        <input
          maxLength={200}
          value={business.legal_name}
          onChange={(e) => setField("legal_name", e.target.value)}
          className={inputClass}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-nyte-muted">Website</span>
          <input
            type="url"
            maxLength={500}
            placeholder="https://"
            value={business.website_url}
            onChange={(e) => setField("website_url", e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-nyte-muted">Customer support phone</span>
          <input
            type="tel"
            placeholder="+15551234567"
            pattern="\+[1-9][0-9]{6,14}"
            title="International format, e.g. +15551234567"
            value={business.support_phone}
            onChange={(e) => setField("support_phone", e.target.value)}
            className={inputClass}
          />
        </label>
      </div>

      <label className="block">
        <span className="text-sm font-medium text-nyte-muted">Redemption / pickup address(es)</span>
        <textarea
          rows={2}
          placeholder="One address per line"
          value={business.addresses}
          onChange={(e) => setField("addresses", e.target.value)}
          className={inputClass}
        />
      </label>

      <label className="block">
        <span className="text-sm font-medium text-nyte-muted">About your business</span>
        <textarea
          rows={3}
          maxLength={500}
          value={business.bio}
          onChange={(e) => setField("bio", e.target.value)}
          className={inputClass}
        />
        <span className="mt-1 block text-right text-xs text-nyte-muted">{business.bio.length}/500</span>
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
