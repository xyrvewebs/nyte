"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Tier, VendorCategory } from "@nyte/shared";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  VendorProfileFields,
  businessFieldsFrom,
  businessFieldsPayload,
  type BusinessFields,
  type Hours,
} from "./vendor-profile-fields";

export function VendorOnboardingForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [category, setCategory] = useState<VendorCategory | "">("");
  const [tierEligibility, setTierEligibility] = useState<Tier[]>([]);
  const [hours, setHours] = useState<Hours>({});
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [business, setBusiness] = useState<BusinessFields>(businessFieldsFrom());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/vendors", {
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
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not create vendor profile");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create vendor profile");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <h1 className="font-display text-2xl text-nyte-offwhite">Become a NYTE vendor</h1>
      <p className="mt-2 text-sm text-nyte-muted">
        Tell us about your venue. You can add photos and connect payouts right after.
      </p>

      <form onSubmit={handleSubmit} className="mt-8">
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

        {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

        <Button type="submit" disabled={loading} className="mt-8 w-full">
          {loading ? "Submitting..." : "Submit for review"}
        </Button>
      </form>
    </Card>
  );
}
