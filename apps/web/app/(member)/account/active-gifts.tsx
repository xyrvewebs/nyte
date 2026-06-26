"use client";

import { useState } from "react";
import type { Database } from "@nyte/shared";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RedemptionQr } from "./redemption-qr";

type Gift = Database["public"]["Tables"]["gifts"]["Row"];

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

export function ActiveGifts({ gifts }: { gifts: Gift[] }) {
  const [openGiftId, setOpenGiftId] = useState<string | null>(null);

  if (gifts.length === 0) return null;

  return (
    <Card tone="notice">
      <h2 className="font-display text-lg text-nyte-offwhite">Active gifts</h2>
      <ul className="mt-4 space-y-4">
        {gifts.map((gift) => (
          <li key={gift.id}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-nyte-offwhite">{gift.occasion ?? "A night out"}</p>
                <p className="text-xs text-nyte-muted">
                  {formatCurrency(gift.balance, gift.balance_currency)} available
                </p>
              </div>
              <Button
                size="sm"
                variant={openGiftId === gift.id ? "ghost" : "primary"}
                onClick={() => setOpenGiftId(openGiftId === gift.id ? null : gift.id)}
              >
                {openGiftId === gift.id ? "Hide" : "Show redemption QR"}
              </Button>
            </div>
            {openGiftId === gift.id && (
              <div className="mt-4 flex justify-center">
                <RedemptionQr giftId={gift.id} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}
