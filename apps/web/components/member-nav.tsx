"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

type NavItem = {
  href: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
  matchPrefix?: string;
};

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z" />
      <path d="M9 21V12h6v9" />
    </svg>
  );
}

function ShopIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      <path d="M3 6h18l-2 9H5L3 6z" />
      <path d="M3 6l-1-3H1" />
      <circle cx="9" cy="20" r="1" />
      <circle cx="16" cy="20" r="1" />
    </svg>
  );
}

function RewardsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function OrdersIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      <rect x="5" y="2" width="14" height="20" rx="2" />
      <path d="M9 7h6M9 11h6M9 15h4" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

export function MemberNav({ cartCount = 0 }: { cartCount?: number }) {
  const pathname = usePathname();

  const navItems: NavItem[] = [
    { href: "/account", label: "Home", icon: <HomeIcon /> },
    { href: "/account/shop", label: "Shop", icon: <ShopIcon />, matchPrefix: "/account/shop" },
    { href: "/account/rewards", label: "Rewards", icon: <RewardsIcon />, matchPrefix: "/account/rewards" },
    { href: "/account/orders", label: "Orders", icon: <OrdersIcon />, matchPrefix: "/account/orders" },
    { href: "/account/cart", label: "Cart", icon: <CartIcon />, matchPrefix: "/account/cart", badge: cartCount },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-nyte-border/60 bg-nyte-bg/95 backdrop-blur-md"
      aria-label="Main navigation"
    >
      <div className="mx-auto flex max-w-lg items-center justify-around px-2 py-2 sm:max-w-2xl">
        {navItems.map(({ href, label, icon, badge, matchPrefix }) => {
          const isActive = matchPrefix
            ? pathname.startsWith(matchPrefix)
            : pathname === href || (href === "/account" && pathname === "/account");

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "relative flex flex-col items-center gap-1 rounded-lg px-3 py-2 text-[10px] font-medium uppercase tracking-wider transition-colors duration-snap ease-nyte",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nyte-gold focus-visible:ring-offset-2 focus-visible:ring-offset-nyte-bg",
                isActive
                  ? "text-nyte-gold"
                  : "text-nyte-muted hover:text-nyte-offwhite"
              )}
              aria-current={isActive ? "page" : undefined}
            >
              <span className="relative">
                {icon}
                {badge != null && badge > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-nyte-gold text-[9px] font-bold text-black">
                    {badge > 9 ? "9+" : badge}
                  </span>
                )}
              </span>
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
