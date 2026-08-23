"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/cn";

const NAV_LINKS = [
  { href: "/membership", label: "Membership" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/gifting", label: "Gifting" },
  { href: "/on-the-town", label: "On the Town" },
  { href: "/partners", label: "Partners" },
];

type HeaderUser = { email: string | null } | null;

export function Header({ user }: { user: HeaderUser }) {
  const router = useRouter();
  const supabase = createClient();
  const [scrolled, setScrolled] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  async function handleSignOut() {
    setSigningOut(true);
    await supabase.auth.signOut();
    router.refresh();
    setSigningOut(false);
  }

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled
          ? "border-b border-nyte-border bg-nyte-bg/90 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <Container className="flex h-20 items-center justify-between">
        <Link
          href="/"
          className="font-display text-2xl tracking-[0.25em] text-nyte-offwhite"
        >
          NYTE
        </Link>

        <nav className="hidden items-center gap-10 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-nyte-muted transition-colors hover:text-nyte-gold"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {user ? (
          <div className="flex items-center gap-3">
            <Button href="/account/shop" variant="ghost" size="sm" className="hidden sm:inline-flex">
              Shop
            </Button>
            <Button href="/account" size="sm">
              My Account
            </Button>
            <button
              onClick={handleSignOut}
              disabled={signingOut}
              className="text-xs text-nyte-muted transition-colors hover:text-nyte-offwhite disabled:opacity-50"
            >
              {signingOut ? "..." : "Sign out"}
            </button>
          </div>
        ) : (
          <Button href="/sign-in" variant="ghost" size="sm">
            Sign In
          </Button>
        )}
      </Container>
    </header>
  );
}
