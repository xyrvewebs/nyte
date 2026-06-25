import Link from "next/link";
import { Container } from "@/components/ui/container";

const FOOTER_LINKS = [
  { href: "/membership", label: "Membership" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/gifting", label: "Gifting" },
  { href: "/partners", label: "Partners" },
];

export function Footer() {
  return (
    <footer className="border-t border-nyte-border bg-nyte-bg">
      <Container className="flex flex-col items-center gap-6 py-12 text-center sm:flex-row sm:items-start sm:justify-between sm:text-left">
        <div>
          <p className="font-display text-xl tracking-[0.25em] text-nyte-offwhite">NYTE</p>
          <p className="mt-2 text-sm text-nyte-muted">Night on the Town.</p>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-6">
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-nyte-muted transition-colors hover:text-nyte-gold"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <p className="text-xs text-nyte-muted">
          © {new Date().getFullYear()} NYTE. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}
