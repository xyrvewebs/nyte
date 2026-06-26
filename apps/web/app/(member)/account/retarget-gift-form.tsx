"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function RetargetGiftForm({ giftId }: { giftId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [recipientName, setRecipientName] = useState("");
  const [recipientContact, setRecipientContact] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="text-xs text-nyte-gold hover:underline">
        Re-target
      </button>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/gift-retarget", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gift_id: giftId,
          recipient_name: recipientName,
          recipient_contact: recipientContact,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not re-target this gift");
      router.refresh();
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not re-target this gift");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-2 space-y-2 rounded-lg border border-nyte-border p-3">
      <input
        required
        placeholder="New recipient name"
        value={recipientName}
        onChange={(e) => setRecipientName(e.target.value)}
        className="w-full rounded border border-nyte-border bg-nyte-surface px-2 py-1 text-xs text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
      />
      <input
        required
        placeholder="New recipient phone or email"
        value={recipientContact}
        onChange={(e) => setRecipientContact(e.target.value)}
        className="w-full rounded border border-nyte-border bg-nyte-surface px-2 py-1 text-xs text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={loading}>
          {loading ? "..." : "Send"}
        </Button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-xs text-nyte-muted hover:text-nyte-offwhite"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
