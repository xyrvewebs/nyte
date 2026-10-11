"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { SignOutButton } from "./sign-out-button";
import { NotificationBell } from "./notifications/notification-bell";

function initials(name: string | null, email: string | null) {
  if (name) {
    const parts = name.trim().split(/\s+/);
    return parts.length >= 2
      ? (parts[0][0] + parts[1][0]).toUpperCase()
      : parts[0][0].toUpperCase();
  }
  return email ? email[0].toUpperCase() : "N";
}

const NAV_LINKS = [
  { href: "/account/shop", label: "Shop" },
  { href: "/account/rewards", label: "Rewards" },
  { href: "/account/orders", label: "Orders" },
  { href: "/account/bookings", label: "Bookings" },
  { href: "/account/deals", label: "My deals" },
  { href: "/account/gifts", label: "Gifts" },
  { href: "/account/concierge", label: "Concierge" },
] as const;

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

export function MemberHeader({
  displayName,
  email,
  cartCount,
  coinBalance,
  unreadNotifications,
  isDemoMode = false,
}: {
  displayName: string | null;
  email: string | null;
  cartCount: number;
  coinBalance: number;
  unreadNotifications: number;
  isDemoMode?: boolean;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close account menu on outside click
  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  // Close drawer on route change
  useEffect(() => setDrawerOpen(false), [pathname]);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-nyte-border/50 bg-nyte-bg/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-screen-xl items-center gap-6 px-6">

          {/* Wordmark */}
          <Link
            href="/account"
            className="font-display text-xl tracking-wider text-nyte-gold transition-opacity hover:opacity-80"
          >
            NYTE
          </Link>

          {isDemoMode && (
            <a
              href="/api/demo/exit"
              className="hidden items-center gap-1.5 rounded-chip border border-nyte-gold/30 bg-nyte-gold/8 px-2.5 py-1 text-[11px] font-medium text-nyte-gold transition-colors hover:bg-nyte-gold/15 sm:inline-flex"
            >
              Demo mode · Exit
            </a>
          )}

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Member navigation">
            {NAV_LINKS.map(({ href, label }) => {
              const active = pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "rounded-md px-3 py-2 text-sm font-medium transition-[color,background-color] duration-snap",
                    active
                      ? "bg-nyte-gold/8 text-nyte-gold"
                      : "text-nyte-muted hover:bg-white/[0.04] hover:text-nyte-offwhite"
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Right cluster */}
          <div className="ml-auto flex items-center gap-3">

            {/* NYTECoin balance — desktop only */}
            {coinBalance > 0 && (
              <Link
                href="/account/rewards"
                className="hidden items-center gap-1.5 rounded-chip border border-nyte-gold/25 bg-nyte-gold/8 px-3 py-1.5 text-xs font-medium text-nyte-gold transition-colors hover:bg-nyte-gold/15 sm:flex"
              >
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-3 w-3" aria-hidden="true">
                  <circle cx="8" cy="8" r="6" />
                  <path d="M8 5v1m0 4v1M6.5 6.5C6.5 5.7 7.2 5.3 8 5.3s1.5.5 1.5 1.2S8.8 7.7 8 7.7s-1.5.5-1.5 1.2S7.2 10.7 8 10.7s1.5-.4 1.5-1.2" />
                </svg>
                {coinBalance.toLocaleString()} NC
              </Link>
            )}

            {/* Notification bell */}
            <NotificationBell initialUnread={unreadNotifications} />

            {/* Cart */}
            <Link
              href="/account/cart"
              aria-label={`Cart${cartCount > 0 ? `, ${cartCount} items` : ""}`}
              className="relative rounded-md p-2 text-nyte-muted transition-colors hover:text-nyte-offwhite"
            >
              <CartIcon />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-nyte-gold text-[9px] font-bold text-black">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </Link>

            {/* Account menu — desktop */}
            <div ref={menuRef} className="relative hidden lg:block">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-haspopup="true"
                aria-label="Account menu"
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-full border text-sm font-medium transition-[border-color,box-shadow] duration-snap",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nyte-gold focus-visible:ring-offset-2 focus-visible:ring-offset-nyte-bg",
                  menuOpen
                    ? "border-nyte-gold bg-nyte-surface-raised text-nyte-gold"
                    : "border-nyte-gold/30 bg-nyte-surface-raised text-nyte-gold hover:border-nyte-gold"
                )}
              >
                {initials(displayName, email)}
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 overflow-hidden rounded-card border border-nyte-border bg-nyte-surface shadow-elevation-3">
                  {/* Identity */}
                  <div className="border-b border-nyte-border px-4 py-3">
                    {displayName && (
                      <p className="truncate text-sm font-medium text-nyte-offwhite">{displayName}</p>
                    )}
                    {email && (
                      <p className="truncate text-xs text-nyte-muted">{email}</p>
                    )}
                  </div>
                  {/* Links */}
                  <div className="py-1">
                    <Link
                      href="/account"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2.5 text-sm text-nyte-muted transition-colors hover:bg-nyte-surface-raised hover:text-nyte-offwhite"
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/account/settings"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2.5 text-sm text-nyte-muted transition-colors hover:bg-nyte-surface-raised hover:text-nyte-offwhite"
                    >
                      Settings
                    </Link>
                  </div>
                  <div className="border-t border-nyte-border py-1">
                    <SignOutButton />
                  </div>
                </div>
              )}
            </div>

            {/* Hamburger — mobile */}
            <button
              onClick={() => setDrawerOpen((o) => !o)}
              aria-expanded={drawerOpen}
              aria-label={drawerOpen ? "Close menu" : "Open menu"}
              className="rounded-md p-2 text-nyte-muted transition-colors hover:text-nyte-offwhite lg:hidden"
            >
              {drawerOpen ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-5 w-5" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-5 w-5" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          {/* Panel */}
          <div className="absolute right-0 top-0 flex h-full w-72 flex-col border-l border-nyte-border bg-nyte-bg shadow-elevation-3">
            {/* Identity */}
            <div className="border-b border-nyte-border px-6 py-5 pt-20">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-nyte-gold/30 bg-nyte-surface-raised text-sm font-medium text-nyte-gold">
                {initials(displayName, email)}
              </div>
              {displayName && (
                <p className="mt-2 font-display text-base text-nyte-offwhite">{displayName}</p>
              )}
              {email && <p className="text-xs text-nyte-muted">{email}</p>}
              {coinBalance > 0 && (
                <p className="mt-2 text-sm text-nyte-gold">{coinBalance.toLocaleString()} NC</p>
              )}
            </div>

            {/* Nav links */}
            <nav className="flex-1 overflow-y-auto py-4">
              {NAV_LINKS.map(({ href, label }) => {
                const active = pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      "block px-6 py-3 text-sm font-medium transition-colors",
                      active
                        ? "text-nyte-gold"
                        : "text-nyte-muted hover:text-nyte-offwhite"
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    {label}
                  </Link>
                );
              })}
              <Link
                href="/account/settings"
                className="block px-6 py-3 text-sm font-medium text-nyte-muted transition-colors hover:text-nyte-offwhite"
              >
                Settings
              </Link>
            </nav>

            <div className="border-t border-nyte-border py-2">
              <SignOutButton />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
