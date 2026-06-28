import Link from "next/link";

const LINKS = [
  { href: "/admin", label: "Vendors" },
  { href: "/admin/subscriptions", label: "Subscriptions" },
  { href: "/admin/disputes", label: "Disputes" },
  { href: "/admin/refunds", label: "Refunds" },
  { href: "/admin/entitlements", label: "Entitlements" },
  { href: "/admin/leads", label: "Leads & waitlist" },
  { href: "/admin/regions", label: "Regions" },
];

export function AdminNav() {
  return (
    <nav className="flex flex-wrap gap-2">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="rounded-full border border-nyte-border px-4 py-1.5 text-xs text-nyte-muted transition-colors hover:border-nyte-gold hover:text-nyte-gold"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
