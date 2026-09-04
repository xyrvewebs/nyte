"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Database } from "@nyte/shared";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import { DiscreteTabs, type DiscreteTabItem } from "@/components/watermelon/discrete-tabs";
import {
  NightlifeIcon,
  RestaurantIcon,
  HotelIcon,
  TransportationIcon,
  EventsIcon,
} from "../shop/icons";
import { TicketIcon, RewardsIcon } from "@/components/icons/bundle-icons";

type CatalogItem = Database["public"]["Tables"]["nytecoin_catalog_items"]["Row"];

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  drinks: NightlifeIcon,
  restaurants: RestaurantIcon,
  restaurant: RestaurantIcon,
  hotels: HotelIcon,
  hotel: HotelIcon,
  rideshare: TransportationIcon,
  transportation: TransportationIcon,
  events: EventsIcon,
  flights: TicketIcon,
  flight: TicketIcon,
  cruises: RewardsIcon,
  cruise: RewardsIcon,
};

function categoryIcon(category: string): React.ComponentType<{ className?: string }> {
  return CATEGORY_ICONS[category.toLowerCase()] ?? RewardsIcon;
}

const CATEGORY_PHOTOS: Record<string, string> = {
  drinks:         "https://picsum.photos/seed/nyte-cocktail-bar-drinks/400/220",
  restaurants:    "https://picsum.photos/seed/nyte-fine-dining-table/400/220",
  restaurant:     "https://picsum.photos/seed/nyte-fine-dining-table/400/220",
  hotels:         "https://picsum.photos/seed/nyte-hotel-suite-luxury/400/220",
  hotel:          "https://picsum.photos/seed/nyte-hotel-suite-luxury/400/220",
  rideshare:      "https://picsum.photos/seed/nyte-luxury-car-interior/400/220",
  transportation: "https://picsum.photos/seed/nyte-luxury-car-interior/400/220",
  events:         "https://picsum.photos/seed/nyte-concert-vip-box/400/220",
  flights:        "https://picsum.photos/seed/nyte-first-class-cabin/400/220",
  flight:         "https://picsum.photos/seed/nyte-first-class-cabin/400/220",
  cruises:        "https://picsum.photos/seed/nyte-cruise-luxury-deck/400/220",
  cruise:         "https://picsum.photos/seed/nyte-cruise-luxury-deck/400/220",
};

function categoryPhoto(category: string): string {
  return (
    CATEGORY_PHOTOS[category.toLowerCase()] ??
    `https://picsum.photos/seed/nyte-reward-${encodeURIComponent(category)}/400/220`
  );
}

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
  const [redeemedIds, setRedeemedIds] = useState<Set<string>>(new Set());

  async function redeem(item: CatalogItem) {
    setRedeemingId(item.id);
    setError(null);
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
      setRedeemedIds((prev) => new Set([...prev, item.id]));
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

  const tabs: DiscreteTabItem[] = categories.map((category) => {
    const Icon = categoryIcon(category);
    return {
      id: category,
      label: category.charAt(0).toUpperCase() + category.slice(1),
      icon: <Icon className="h-4 w-4" />,
      activeColor: "text-nyte-gold",
    };
  });

  return (
    <div>
      {/* Category filter tabs */}
      <DiscreteTabs
        tabs={tabs}
        defaultTab={activeCategory}
        onTabChange={setActiveCategory}
      />

      {error && (
        <p className="mt-4 rounded-card border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleItems.map((item) => {
          const canAfford = balance >= item.cost_coins;
          const isRedeeming = redeemingId === item.id;
          const isRedeemed = redeemedIds.has(item.id);
          const photo = categoryPhoto(item.category ?? "");

          return (
            <div
              key={item.id}
              className={cn(
                "group overflow-hidden rounded-card-lg border transition-[border-color,box-shadow] duration-smooth ease-nyte",
                canAfford && !isRedeemed
                  ? "border-nyte-border bg-nyte-surface hover:border-nyte-gold/35 hover:shadow-elevation-2"
                  : "border-nyte-border/60 bg-nyte-surface"
              )}
            >
              {/* Photo header */}
              <div className="relative aspect-[16/9] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo}
                  alt=""
                  aria-hidden="true"
                  className={cn(
                    "h-full w-full object-cover transition-[filter,transform] duration-smooth ease-nyte",
                    isRedeemed
                      ? "brightness-50"
                      : canAfford
                        ? "brightness-75 group-hover:brightness-90 group-hover:scale-[1.03]"
                        : "brightness-[0.4]"
                  )}
                />

                {/* Gradient overlay */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-nyte-surface via-transparent to-transparent" />

                {/* Redeemed overlay */}
                {isRedeemed && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                    <div className="flex flex-col items-center gap-1 text-center">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-nyte-gold/50 bg-nyte-gold/20">
                        <svg
                          viewBox="0 0 16 16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-5 w-5 text-nyte-gold"
                          aria-hidden="true"
                        >
                          <path d="M3 8l3.5 3.5L13 4" />
                        </svg>
                      </span>
                      <p className="text-xs font-medium text-nyte-gold">Redeemed</p>
                    </div>
                  </div>
                )}

                {/* Insufficient coins overlay */}
                {!canAfford && !isRedeemed && (
                  <div className="absolute inset-x-0 bottom-0 px-3 py-2">
                    <p className="text-[11px] font-medium text-nyte-muted">
                      Need {(item.cost_coins - balance).toLocaleString()} more coins
                    </p>
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="flex flex-col gap-3 p-4">
                <div>
                  <p className="font-display text-base leading-snug text-nyte-offwhite">
                    {item.name}
                  </p>
                  {item.description && (
                    <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-nyte-muted">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span
                    className={cn(
                      "text-sm font-medium tabular-nums",
                      canAfford ? "text-nyte-gold" : "text-nyte-muted"
                    )}
                  >
                    {item.cost_coins.toLocaleString()} coins
                  </span>

                  <button
                    onClick={() => redeem(item)}
                    disabled={!canAfford || isRedeeming || isRedeemed}
                    className={cn(
                      "cursor-pointer rounded-chip border px-4 py-1.5 text-xs font-medium transition-[border-color,background-color,color,opacity] duration-snap ease-nyte",
                      isRedeemed
                        ? "cursor-default border-nyte-gold/25 bg-nyte-gold/8 text-nyte-gold/60"
                        : canAfford
                          ? "border-nyte-gold/50 bg-nyte-gold/10 text-nyte-gold hover:bg-nyte-gold/20 disabled:cursor-not-allowed disabled:opacity-60"
                          : "cursor-not-allowed border-nyte-border/60 text-nyte-muted opacity-60"
                    )}
                  >
                    {isRedeeming
                      ? "Redeeming..."
                      : isRedeemed
                        ? "Redeemed"
                        : canAfford
                          ? "Redeem"
                          : "Not enough coins"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
