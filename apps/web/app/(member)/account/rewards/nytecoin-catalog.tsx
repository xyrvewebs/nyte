"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Database } from "@nyte/shared";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type CatalogItem = Database["public"]["Tables"]["nytecoin_catalog_items"]["Row"];

/**
 * Retries once on an actual network failure (fetch throwing) — never on
 * a clean server response, since a 400 (insufficient balance, inactive
 * item) retrying with the same body would just fail again identically.
 */
async function postWithRetry(url: string, body: unknown) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    } catch (err) {
      if (attempt === 1) throw err;
    }
  }
  throw new Error("unreachable");
}

export function NytecoinCatalog({
  items,
  balance,
}: {
  items: CatalogItem[];
  balance: number;
}) {
  const router = useRouter();
  const categories = useMemo(() => Array.from(new Set(items.map((i) => i.category))), [items]);
  const [activeCategory, setActiveCategory] = useState(categories[0] ?? "");
  const [redeemingId, setRedeemingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [redeemedId, setRedeemedId] = useState<string | null>(null);

  async function redeem(item: CatalogItem) {
    setRedeemingId(item.id);
    setError(null);
    setRedeemedId(null);
    // Minted once per click and reused across the single network-failure
    // retry above — a fresh click is a new logical intent and gets a new
    // key, but a retry of the same click can never double-debit.
    const idempotencyKey = crypto.randomUUID();
    try {
      const res = await postWithRetry("/api/nytecoin-redeem", {
        catalog_item_id: item.id,
        idempotency_key: idempotencyKey,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not redeem this item");
        return;
      }
      setRedeemedId(item.id);
      router.refresh();
    } catch {
      setError("Couldn't reach the server — please try again.");
    } finally {
      setRedeemingId(null);
    }
  }

  if (items.length === 0) {
    return (
      <Card>
        <p className="text-sm text-nyte-muted">No rewards are available right now.</p>
      </Card>
    );
  }

  const visibleItems = items.filter((i) => i.category === activeCategory);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setActiveCategory(category)}
            className={`rounded-full border px-4 py-1.5 text-xs capitalize transition-colors ${
              activeCategory === category
                ? "border-nyte-gold bg-nyte-gold/10 text-nyte-gold"
                : "border-nyte-border text-nyte-muted hover:text-nyte-offwhite"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleItems.map((item) => {
          const canAfford = balance >= item.cost_coins;
          return (
            <Card key={item.id}>
              <p className="font-display text-base text-nyte-offwhite">{item.name}</p>
              {item.description && (
                <p className="mt-1 text-sm text-nyte-muted">{item.description}</p>
              )}
              <p className="mt-4 text-sm text-nyte-gold">
                {item.cost_coins.toLocaleString()} coins
              </p>
              <Button
                size="sm"
                className="mt-4"
                disabled={!canAfford || redeemingId === item.id}
                onClick={() => redeem(item)}
              >
                {redeemingId === item.id
                  ? "Redeeming..."
                  : redeemedId === item.id
                    ? "Redeemed"
                    : canAfford
                      ? "Redeem"
                      : "Not enough coins"}
              </Button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
