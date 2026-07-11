import Link from "next/link";
import type { Database } from "@nyte/shared";
import { RetargetGiftForm } from "./retarget-gift-form";

type Gift = Database["public"]["Tables"]["gifts"]["Row"];

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

export function GiftsList({ gifts, currentUserId }: { gifts: Gift[]; currentUserId: string }) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium uppercase tracking-wider text-nyte-muted">Gifts</h2>
        <Link href="/account/gifts" className="text-xs text-nyte-gold hover:underline">
          See all
        </Link>
      </div>

      {gifts.length === 0 ? (
        <p className="mt-3 text-sm text-nyte-muted">No gifts sent or received yet.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {gifts.map((gift) => {
            const isSent = gift.organizer_id === currentUserId;
            return (
              <li key={gift.id} className="text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-nyte-offwhite">
                    {isSent ? "Sent" : "Received"}
                    {gift.occasion ? ` — ${gift.occasion}` : ""}
                  </span>
                  <span className="text-xs capitalize text-nyte-muted">{gift.status}</span>
                </div>
                <p className="mt-0.5 text-xs text-nyte-muted">
                  {formatCurrency(gift.balance, gift.balance_currency)} of{" "}
                  {formatCurrency(gift.target_amount, gift.balance_currency)} funded ·{" "}
                  {new Date(gift.created_at).toLocaleDateString()}
                </p>
                {isSent && gift.status === "declined" && (
                  <div className="mt-1">
                    <RetargetGiftForm giftId={gift.id} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
