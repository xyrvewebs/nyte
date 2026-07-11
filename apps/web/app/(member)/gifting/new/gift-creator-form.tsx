"use client";

import { useState } from "react";
import type { Tier } from "@nyte/shared";
import { TIERS } from "@nyte/shared";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GiftQrCode } from "./gift-qr-code";

type Vendor = { id: string; name: string };

export function GiftCreatorForm({ vendors }: { vendors: Vendor[] }) {
  const [recipientName, setRecipientName] = useState("");
  const [recipientContact, setRecipientContact] = useState("");
  const [occasion, setOccasion] = useState("");
  const [tier, setTier] = useState<Tier | "">("");
  const [targetAmount, setTargetAmount] = useState("");
  const [venueLock, setVenueLock] = useState("");
  const [deadline, setDeadline] = useState("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ id: string; url: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/gifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipient_name: recipientName,
          recipient_contact: recipientContact,
          occasion: occasion || undefined,
          tier: tier || undefined,
          target_amount: Number(targetAmount),
          venue_lock: venueLock || undefined,
          deadline: deadline ? new Date(deadline).toISOString() : undefined,
          message: message || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not create gift");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create gift");
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    return (
      <Card tone="notice" className="text-center">
        <p className="font-display text-2xl text-nyte-offwhite">Your gift is live</p>
        <p className="mt-2 text-sm text-nyte-muted">
          Share this link or QR code with anyone who wants to chip in.
        </p>

        <div className="mt-6 flex justify-center">
          <GiftQrCode url={result.url} />
        </div>

        <p className="mt-6 break-all rounded-lg border border-nyte-border bg-nyte-surface px-4 py-3 text-sm text-nyte-offwhite">
          {result.url}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button href={`/g/${result.id}`} variant="ghost" size="md">
            View gift page
          </Button>
          <Button href="/account/gifts" size="md">
            My gifts
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Recipient name">
          <input
            required
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Recipient phone or email">
          <input
            required
            value={recipientContact}
            onChange={(e) => setRecipientContact(e.target.value)}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Occasion (optional)">
          <input
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            placeholder="Birthday, anniversary..."
            className={inputClass}
          />
        </Field>
        <Field label="Tier (optional)">
          <select
            value={tier}
            onChange={(e) => setTier(e.target.value as Tier | "")}
            className={inputClass}
          >
            <option value="">No specific tier</option>
            {TIERS.map((t) => (
              <option key={t} value={t} className="capitalize">
                {t[0].toUpperCase() + t.slice(1)}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Target amount (USD)">
        <input
          required
          type="number"
          min="1"
          step="1"
          value={targetAmount}
          onChange={(e) => setTargetAmount(e.target.value)}
          className={inputClass}
        />
      </Field>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Venue (optional)">
          <select
            value={venueLock}
            onChange={(e) => setVenueLock(e.target.value)}
            className={inputClass}
          >
            <option value="">No specific venue</option>
            {vendors.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Deadline (optional)">
          <input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className={inputClass}
          />
        </Field>
      </div>

      <Field label="Message (optional)">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
          className={inputClass}
        />
      </Field>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Creating..." : "Create gift"}
      </Button>
    </form>
  );
}

const inputClass =
  "mt-1 w-full rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-nyte-offwhite placeholder:text-nyte-muted focus:border-nyte-gold focus:outline-none";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-nyte-muted">{label}</span>
      {children}
    </label>
  );
}
