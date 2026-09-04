"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { VENDOR_CATEGORIES } from "@nyte/shared";
import { TopBar } from "./top-bar";
import { CategoryRail } from "./category-rail";
import { CategoryTiles } from "./category-tiles";
import { StoreCarousel } from "./store-carousel";
import { StoreCard } from "./store-card";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import type { PublicVendor } from "./types";

type LockedVendor = {
  id: string;
  name: string;
  category: string | null;
  photo_urls: string[];
  min_tier: string;
};

type SortOption = "default" | "newest" | "az";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "default", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "az",     label: "A–Z"     },
];

const CATEGORY_LABELS: Record<string, string> = {
  nightlife:      "Nightlife",
  restaurant:     "Restaurants",
  hotel:          "Hotels",
  beauty:         "Beauty",
  transportation: "Transportation",
  events:         "Events",
};

const GIFTING_CATEGORIES = new Set(["restaurant", "nightlife", "events"]);

export function ShopView({
  allVendors,
  lockedVendors,
  recentlyViewed,
  currentTier,
  city,
  displayName,
  email,
  isDemoMode = false,
}: {
  allVendors: PublicVendor[];
  lockedVendors: LockedVendor[];
  recentlyViewed: PublicVendor[];
  currentTier: string | null;
  city: string;
  displayName: string | null;
  email: string | null;
  isDemoMode?: boolean;
}) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeSort, setActiveSort] = useState<SortOption>("default");

  // ── Carousel slices (derived once from the full vendor list) ───────────────
  const featured = useMemo(
    () => allVendors.filter((v) => v.photo_urls.length > 0).slice(0, 8),
    [allVendors]
  );
  const newOnNyte = useMemo(
    () =>
      [...allVendors]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 8),
    [allVendors]
  );
  const exclusives = useMemo(
    () => allVendors.filter((v) => !v.tier_eligibility.includes("silver")).slice(0, 8),
    [allVendors]
  );
  const gifting = useMemo(
    () => allVendors.filter((v) => GIFTING_CATEGORIES.has(v.category ?? "")).slice(0, 8),
    [allVendors]
  );

  const exclusivesTitle = currentTier
    ? `${currentTier.charAt(0).toUpperCase() + currentTier.slice(1)} exclusives`
    : "Premium exclusives";

  // ── Per-category map ───────────────────────────────────────────────────────
  const vendorsByCategory = useMemo(() => {
    const map = new Map<string, PublicVendor[]>();
    for (const cat of VENDOR_CATEGORIES) {
      map.set(cat, allVendors.filter((v) => v.category === cat));
    }
    return map;
  }, [allVendors]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of VENDOR_CATEGORIES) {
      counts[cat] = vendorsByCategory.get(cat)?.length ?? 0;
    }
    return counts;
  }, [vendorsByCategory]);

  // ── Grid sections — instant client-side filter + sort ─────────────────────
  const sections = useMemo(() => {
    const cats = activeCategory ? [activeCategory] : [...VENDOR_CATEGORIES];
    return cats
      .map((cat) => ({
        category: cat,
        vendors: vendorsByCategory.get(cat) ?? [],
      }))
      .filter((s) => s.vendors.length > 0)
      .map((s) => {
        const sorted =
          activeSort === "newest"
            ? [...s.vendors].sort(
                (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
              )
            : activeSort === "az"
              ? [...s.vendors].sort((a, b) => a.name.localeCompare(b.name))
              : s.vendors;
        return { ...s, vendors: sorted };
      });
  }, [activeCategory, activeSort, vendorsByCategory]);

  return (
    <>
      {/* ── Sticky shop header (below global MemberHeader at top-16) ─────── */}
      <div className="sticky top-16 z-30 border-b border-nyte-border/40 bg-nyte-bg/95 backdrop-blur-md">
        <TopBar
          city={city}
          displayName={displayName}
          email={email}
          searchPool={isDemoMode ? allVendors : null}
        />
        <CategoryRail activeCategory={activeCategory} onSelect={setActiveCategory} />
      </div>

      {/* ── Page entry moment — greeting + city context ──────────────────── */}
      {!activeCategory && (
        <div className="px-4 pb-2 pt-8 sm:px-8">
          <h1 className="font-display text-3xl tracking-wide text-nyte-offwhite">
            {city && city !== "NYTE" ? `Tonight in ${city}` : "Tonight's picks"}
          </h1>
          {displayName && (
            <p className="mt-1 text-sm text-nyte-muted">
              Handpicked for {displayName.split(" ")[0]}
            </p>
          )}
        </div>
      )}

      {/* ── Curated carousels — hidden while a category is filtered ────────── */}
      {!activeCategory && (
        <div className="space-y-10 py-6">
          <StoreCarousel title="Featured" vendors={featured} />
          <StoreCarousel
            title="New on NYTE"
            vendors={newOnNyte}
            badge={
              <span className="rounded-chip border border-nyte-gold/35 bg-nyte-gold/8 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-nyte-gold">
                New
              </span>
            }
          />
          {exclusives.length > 0 && (
            <StoreCarousel
              title={exclusivesTitle}
              vendors={exclusives}
              badge={
                <span className="rounded-chip border border-nyte-gold/25 bg-nyte-surface-raised px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-nyte-gold/70">
                  Exclusive
                </span>
              }
            />
          )}
          <StoreCarousel title="Great for gifting" vendors={gifting} />
          {recentlyViewed.length > 0 && (
            <StoreCarousel title="Recently viewed" vendors={recentlyViewed} />
          )}
        </div>
      )}

      {/* ── Category browse tiles ─────────────────────────────────────────── */}
      {!activeCategory && (
        <div className="px-4 pb-10 sm:px-8">
          <div className="mb-5 flex items-center gap-4">
            <h2 className="font-display text-xl text-nyte-offwhite">Browse by category</h2>
            <div className="h-px flex-1 bg-gradient-to-r from-nyte-gold/30 to-transparent" />
          </div>
          <CategoryTiles
            categoryCounts={categoryCounts}
            activeCategory={activeCategory}
            onSelect={setActiveCategory}
          />
        </div>
      )}

      {/* ── Tier upsell ───────────────────────────────────────────────────── */}
      {!activeCategory && lockedVendors.length > 0 && (
        <div className="px-4 pb-2 sm:px-8">
          <div className="rounded-card-lg border border-nyte-gold/20 bg-gradient-to-br from-nyte-surface-raised to-nyte-surface p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-nyte-gold">Unlock more</p>
                <h2 className="mt-1 font-display text-lg text-nyte-offwhite">
                  {lockedVendors.length} more{" "}
                  {lockedVendors.length === 1 ? "venue" : "venues"} await
                </h2>
                <p className="mt-1 text-sm text-nyte-muted">
                  Upgrade your membership to access exclusive partners.
                </p>
              </div>
              <Link
                href="/membership"
                className="flex-shrink-0 rounded-full border border-nyte-gold bg-nyte-gold/10 px-5 py-2 text-sm font-medium text-nyte-gold transition-colors hover:bg-nyte-gold/20"
              >
                Upgrade
              </Link>
            </div>
            <div className="mt-5 flex gap-3 overflow-x-auto pb-1 hide-scrollbar">
              {lockedVendors.slice(0, 6).map((v) => (
                <div
                  key={v.id}
                  className="relative flex w-40 flex-shrink-0 flex-col overflow-hidden rounded-card border border-nyte-border/60 bg-nyte-surface"
                >
                  <div className="relative h-24 w-full overflow-hidden bg-nyte-surface-raised">
                    {v.photo_urls[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={v.photo_urls[0]}
                        alt=""
                        className="h-full w-full object-cover blur-sm brightness-50"
                      />
                    ) : (
                      <div className="h-full w-full bg-gradient-to-br from-nyte-surface-raised to-nyte-surface" />
                    )}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.5}
                        className="h-7 w-7 text-nyte-gold/80"
                        aria-hidden="true"
                      >
                        <rect x="5" y="11" width="14" height="10" rx="2" />
                        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                      </svg>
                    </div>
                    <span className="absolute bottom-1.5 left-1.5 rounded-full border border-nyte-gold/40 bg-black/70 px-2 py-0.5 text-[10px] font-medium capitalize text-nyte-gold">
                      {v.min_tier}+
                    </span>
                  </div>
                  <div className="p-2.5">
                    <p className="truncate text-xs font-medium text-nyte-offwhite">{v.name}</p>
                    {v.category && (
                      <p className="mt-0.5 truncate text-[10px] capitalize text-nyte-muted">
                        {v.category}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── All stores — section divider + sort ───────────────────────────── */}
      <div id="shop-grid" className="scroll-mt-52 px-4 pt-10 sm:px-8">
        <div className="mb-6 flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="h-px w-8 bg-gradient-to-r from-nyte-gold/20 to-transparent" />
            <span className="text-xs uppercase tracking-widest text-nyte-muted">
              {activeCategory
                ? (CATEGORY_LABELS[activeCategory] ?? activeCategory)
                : "All stores"}
            </span>
          </div>

          <div className="ml-auto flex items-center gap-1.5">
            {SORT_OPTIONS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setActiveSort(value)}
                className={cn(
                  "rounded-chip border px-3 py-1 text-xs font-medium transition-colors duration-snap cursor-pointer",
                  activeSort === value
                    ? "border-nyte-gold/40 bg-nyte-gold/10 text-nyte-gold"
                    : "border-nyte-border text-nyte-muted hover:text-nyte-offwhite"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Vertical feed ─────────────────────────────────────────────────── */}
      <div className="space-y-14 px-4 pb-16 sm:px-8">
        {sections.length === 0 ? (
          <Card elevated>
            <p className="text-sm text-nyte-muted">No stores are available at your tier yet.</p>
          </Card>
        ) : (
          sections.map(({ category, vendors }) => (
            <section key={category} id={category} className="scroll-mt-52">
              {!activeCategory && (
                <div className="mb-6 flex items-center gap-4">
                  <h2 className="font-display text-xl text-nyte-offwhite">
                    {CATEGORY_LABELS[category] ?? category}
                  </h2>
                  <div className="h-px flex-1 bg-gradient-to-r from-nyte-gold/30 to-transparent" />
                </div>
              )}
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {vendors.map((vendor, i) => (
                  <div
                    key={vendor.id}
                    className="animate-fade-up h-full"
                    style={{ animationDelay: `${Math.min(i * 45, 315)}ms` }}
                  >
                    <StoreCard vendor={vendor} variant="grid" />
                  </div>
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </>
  );
}
