"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Database, Tier, VendorCategory } from "@nyte/shared";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  VendorProfileFields,
  businessFieldsFrom,
  businessFieldsPayload,
  type BusinessFields,
  type Hours,
} from "./vendor-profile-fields";
import { PhotoUploader } from "./photo-uploader";

type Vendor = Database["public"]["Tables"]["vendors"]["Row"];

export function VendorProfileEditor({ vendor }: { vendor: Vendor }) {
  const router = useRouter();
  const [name, setName] = useState(vendor.name);
  const [category, setCategory] = useState<VendorCategory | "">(
    (vendor.category as VendorCategory) ?? ""
  );
  const [tierEligibility, setTierEligibility] = useState<Tier[]>(vendor.tier_eligibility ?? []);
  const [hours, setHours] = useState<Hours>((vendor.hours as Hours) ?? {});
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [business, setBusiness] = useState<BusinessFields>(businessFieldsFrom(vendor));
  const [photoUrls, setPhotoUrls] = useState<string[]>(vendor.photo_urls ?? []);
  const [logoUrl, setLogoUrl] = useState<string | null>(vendor.logo_url);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function save(extra?: Record<string, unknown>) {
    setError(null);
    setSaved(false);
    setLoading(true);
    try {
      const res = await fetch("/api/vendor-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          category,
          tier_eligibility: tierEligibility,
          hours,
          lat: lat ? Number(lat) : undefined,
          lng: lng ? Number(lng) : undefined,
          ...businessFieldsPayload(business),
          photo_urls: photoUrls,
          logo_url: logoUrl ?? "",
          ...extra,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not save changes");
      setSaved(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save changes");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg text-nyte-offwhite">Venue profile</h2>
        {vendor.kyb_status === "rejected" && (
          <Button size="sm" onClick={() => save({ resubmit: true })} disabled={loading}>
            Resubmit for review
          </Button>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        className="mt-6"
      >
        <VendorProfileFields
          name={name}
          setName={setName}
          category={category}
          setCategory={setCategory}
          tierEligibility={tierEligibility}
          setTierEligibility={setTierEligibility}
          hours={hours}
          setHours={setHours}
          lat={lat}
          setLat={setLat}
          lng={lng}
          setLng={setLng}
          business={business}
          setBusiness={setBusiness}
        />

        <div className="mt-6">
          <PhotoUploader
            vendorId={vendor.id}
            logoUrl={logoUrl}
            photoUrls={photoUrls}
            onLogoChange={setLogoUrl}
            onPhotosChange={setPhotoUrls}
          />
        </div>

        {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
        {saved && !error && <p className="mt-4 text-sm text-nyte-gold">Saved.</p>}

        <Button type="submit" disabled={loading} className="mt-8">
          {loading ? "Saving..." : "Save changes"}
        </Button>
      </form>
    </Card>
  );
}
