"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function GiftLookupForm({ initialGiftId }: { initialGiftId?: string }) {
  const router = useRouter();
  const [giftId, setGiftId] = useState(initialGiftId ?? "");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!giftId) return;
    router.push(`/admin/refunds?gift_id=${encodeURIComponent(giftId)}`);
  }

  return (
    <form onSubmit={submit} className="flex gap-3">
      <input
        type="text"
        placeholder="Gift id"
        value={giftId}
        onChange={(e) => setGiftId(e.target.value)}
        className="flex-1 rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
      />
      <Button size="sm" type="submit">
        Look up
      </Button>
    </form>
  );
}
