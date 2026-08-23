"use client";

import { useState } from "react";
import { createVendorLeadSchema, VENDOR_CATEGORIES } from "@nyte/shared";
import { createClient } from "@/lib/supabase/client";
import { withTimeout } from "@/lib/with-timeout";

const CATEGORY_LABEL: Record<(typeof VENDOR_CATEGORIES)[number], string> = {
  nightlife: "Nightlife",
  restaurant: "Restaurant",
  hotel: "Hotel",
  beauty: "Beauty & barber",
  transportation: "Transportation",
  events: "Events",
};

const inputClass =
  "w-full rounded-card border border-nyte-border bg-nyte-surface px-4 py-2.5 text-sm text-nyte-offwhite placeholder:text-nyte-muted/60 focus:border-nyte-gold/60 focus:outline-none";

export function PartnerLeadForm() {
  const [supabase] = useState(() => createClient());
  const [values, setValues] = useState({
    business_name: "",
    contact_name: "",
    contact_email: "",
    contact_phone: "",
    category: "",
    city: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof typeof values>(key: K, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = createVendorLeadSchema.safeParse({
      ...values,
      category: values.category || undefined,
      contact_name: values.contact_name || undefined,
      contact_phone: values.contact_phone || undefined,
      city: values.city || undefined,
      notes: values.notes || undefined,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the form and try again");
      return;
    }

    setSubmitting(true);
    const outcome = await withTimeout<"ok" | "error">(
      supabase
        .from("vendor_leads")
        .insert(parsed.data)
        .then(({ error }) => (error ? "error" : "ok")),
      6000,
      "error"
    );
    setSubmitting(false);

    if (outcome === "ok") {
      setSubmitted(true);
    } else {
      setError(
        "We couldn't reach our systems just now — email partners@nyte.co directly and we'll follow up."
      );
    }
  }

  if (submitted) {
    return (
      <div className="rounded-card-lg border border-nyte-gold/30 bg-nyte-surface-raised px-6 py-8 text-center">
        <p className="font-display text-lg text-nyte-offwhite">Thanks — we&apos;ll be in touch</p>
        <p className="mt-2 text-sm text-nyte-muted">
          Our partnerships team reviews every submission and reaches out within a few business
          days.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs text-nyte-muted">Business name</label>
          <input
            required
            className={inputClass}
            value={values.business_name}
            onChange={(e) => set("business_name", e.target.value)}
            placeholder="The Aerie Rooftop"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs text-nyte-muted">Contact name</label>
          <input
            className={inputClass}
            value={values.contact_name}
            onChange={(e) => set("contact_name", e.target.value)}
            placeholder="Jane Doe"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs text-nyte-muted">Email</label>
          <input
            required
            type="email"
            className={inputClass}
            value={values.contact_email}
            onChange={(e) => set("contact_email", e.target.value)}
            placeholder="jane@venue.com"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs text-nyte-muted">Phone (optional)</label>
          <input
            className={inputClass}
            value={values.contact_phone}
            onChange={(e) => set("contact_phone", e.target.value)}
            placeholder="+15551234567"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs text-nyte-muted">Category</label>
          <select
            className={inputClass}
            value={values.category}
            onChange={(e) => set("category", e.target.value)}
          >
            <option value="">Select one</option>
            {VENDOR_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABEL[cat]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs text-nyte-muted">City</label>
          <input
            className={inputClass}
            value={values.city}
            onChange={(e) => set("city", e.target.value)}
            placeholder="New York"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs text-nyte-muted">Tell us about your venue</label>
        <textarea
          rows={4}
          className={inputClass}
          value={values.notes}
          onChange={(e) => set("notes", e.target.value)}
          placeholder="What you offer, typical capacity, anything that helps us place you."
        />
      </div>

      {error && (
        <p className="rounded-card border border-red-500/30 bg-red-500/8 px-4 py-3 text-sm text-red-400">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="flex w-full items-center justify-center rounded-card-lg border border-nyte-gold bg-nyte-gold px-6 py-3.5 font-display text-base text-black transition-[background-color,box-shadow] duration-smooth ease-nyte hover:bg-nyte-gold-soft hover:shadow-gold disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Submitting…" : "Submit for review"}
      </button>
    </form>
  );
}
