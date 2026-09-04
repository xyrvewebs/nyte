"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar } from "@/components/ui/avatar";
import type { PublicVendor } from "./types";

function LocationPill({ city }: { city: string }) {
  return (
    <div
      className="inline-flex flex-shrink-0 cursor-default items-center gap-1.5 rounded-chip border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite"
      title="Location from your profile"
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-3.5 w-3.5 flex-shrink-0 text-nyte-gold"
        aria-hidden="true"
      >
        <path d="M8 1.5a4.5 4.5 0 0 1 4.5 4.5c0 3-4.5 8.5-4.5 8.5S3.5 9 3.5 6A4.5 4.5 0 0 1 8 1.5z" />
        <circle cx="8" cy="6" r="1.5" />
      </svg>
      <span className="max-w-[120px] truncate">{city}</span>
    </div>
  );
}

function SearchDropdown({
  query,
  results,
  loading,
  onSelect,
}: {
  query: string;
  results: PublicVendor[] | null;
  loading: boolean;
  onSelect: () => void;
}) {
  return (
    <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-card border border-nyte-border bg-nyte-surface shadow-elevation-3">
      {loading ? (
        <div className="space-y-px p-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : results && results.length === 0 ? (
        <p className="px-4 py-6 text-center text-sm text-nyte-muted">
          No stores found for &ldquo;{query}&rdquo;
        </p>
      ) : (
        <div className="divide-y divide-nyte-border/50 py-1">
          {results?.map((vendor) => (
            <Link
              key={vendor.id}
              href={`/account/shop/${vendor.id}`}
              onClick={onSelect}
              className="flex items-center gap-3 px-4 py-3 transition-colors duration-snap hover:bg-nyte-surface-raised"
            >
              <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-md bg-nyte-surface-raised">
                {vendor.photo_urls?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={vendor.photo_urls[0]} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <span className="font-display text-sm text-nyte-gold/30">
                      {vendor.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm text-nyte-offwhite">{vendor.name}</p>
                <p className="text-xs capitalize text-nyte-muted">{vendor.category}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function TopBar({
  city,
  displayName,
  email,
  searchPool,
}: {
  city: string;
  displayName: string | null;
  email: string | null;
  /**
   * Demo mode only: the vendors already rendered on the page. Search normally
   * runs server-side via the search_public_vendors RPC, which hangs forever
   * against a disconnected backend and leaves this dropdown on its skeleton;
   * when this is non-null the same query is answered locally instead.
   */
  searchPool?: PublicVendor[] | null;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PublicVendor[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  // Stable client instance — createBrowserClient is a singleton but
  // using useState avoids even the singleton lookup on every render.
  const [supabase] = useState(() => createClient());

  const search = useCallback(
    async (q: string) => {
      const term = q.trim();
      if (!term) {
        setResults(null);
        setOpen(false);
        return;
      }
      setOpen(true);

      if (searchPool) {
        const needle = term.toLowerCase();
        setResults(
          searchPool.filter(
            (v) =>
              v.name.toLowerCase().includes(needle) ||
              (v.category ?? "").toLowerCase().includes(needle)
          )
        );
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const { data } = await supabase
          .schema("app")
          .rpc("search_public_vendors", { p_query: term });
        setResults((data as PublicVendor[]) ?? []);
      } finally {
        setLoading(false);
      }
    },
    [supabase, searchPool]
  );

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const q = e.target.value;
    setQuery(q);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(q), 300);
  }

  function clear() {
    setQuery("");
    setResults(null);
    setOpen(false);
  }

  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const showDropdown = open && query.trim().length > 0;

  const searchInputClasses =
    "flex-1 bg-transparent text-sm text-nyte-offwhite placeholder-nyte-muted outline-none";
  const searchWrapClasses =
    "flex items-center gap-2 rounded-chip border border-nyte-border bg-nyte-surface px-4 py-2.5 transition-[border-color] duration-snap ease-nyte focus-within:border-nyte-gold/60";
  const searchIcon = (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 flex-shrink-0 text-nyte-muted"
      aria-hidden="true"
    >
      <circle cx="9" cy="9" r="5.5" />
      <path d="m16 16-3-3" />
    </svg>
  );
  const clearButton = query ? (
    <button
      onClick={clear}
      className="flex-shrink-0 text-nyte-muted transition-colors duration-snap hover:text-nyte-offwhite"
      aria-label="Clear search"
    >
      <svg viewBox="0 0 16 16" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
        <path d="M4.293 4.293a1 1 0 0 1 1.414 0L8 6.586l2.293-2.293a1 1 0 1 1 1.414 1.414L9.414 8l2.293 2.293a1 1 0 0 1-1.414 1.414L8 9.414l-2.293 2.293a1 1 0 0 1-1.414-1.414L6.586 8 4.293 5.707a1 1 0 0 1 0-1.414z" />
      </svg>
    </button>
  ) : null;

  return (
    <div ref={wrapperRef} className="px-4 py-3 sm:px-8">
      {/* Single flex row — location pill / [search, desktop only] / avatar */}
      <div className="flex items-center gap-3">
        <LocationPill city={city} />

        {/* Desktop search: inline, flex-1 */}
        <div className="relative hidden flex-1 sm:block">
          <div className={searchWrapClasses}>
            {searchIcon}
            <input
              type="search"
              placeholder="Search stores…"
              value={query}
              onChange={handleChange}
              onFocus={() => query.trim() && setOpen(true)}
              className={searchInputClasses}
              aria-label="Search stores"
            />
            {clearButton}
          </div>
          {showDropdown && (
            <SearchDropdown
              query={query}
              results={results}
              loading={loading}
              onSelect={clear}
            />
          )}
        </div>

        <div className="ml-auto sm:ml-0">
          <Avatar displayName={displayName} email={email} />
        </div>
      </div>

      {/* Mobile search: full-width row below the location/avatar row */}
      <div className="relative mt-2 sm:hidden">
        <div className={searchWrapClasses}>
          {searchIcon}
          <input
            type="search"
            placeholder="Search stores…"
            value={query}
            onChange={handleChange}
            onFocus={() => query.trim() && setOpen(true)}
            className={searchInputClasses}
            aria-label="Search stores"
          />
          {clearButton}
        </div>
        {showDropdown && (
          <SearchDropdown
            query={query}
            results={results}
            loading={loading}
            onSelect={clear}
          />
        )}
      </div>
    </div>
  );
}
