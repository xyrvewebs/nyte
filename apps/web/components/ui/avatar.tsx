import Link from "next/link";
import { cn } from "@/lib/cn";

function initials(name: string | null, email: string | null): string {
  if (name) {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0][0].toUpperCase();
  }
  if (email) return email[0].toUpperCase();
  return "N";
}

export function Avatar({
  displayName,
  email,
  className,
}: {
  displayName: string | null;
  email: string | null;
  className?: string;
}) {
  return (
    <Link
      href="/account"
      aria-label="Account"
      className={cn(
        "inline-flex h-9 w-9 flex-shrink-0 cursor-pointer items-center justify-center rounded-full border border-nyte-gold/30 bg-nyte-surface-raised text-sm font-medium text-nyte-gold",
        "transition-[border-color,box-shadow] duration-snap ease-nyte",
        "hover:border-nyte-gold hover:shadow-gold",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nyte-gold focus-visible:ring-offset-2 focus-visible:ring-offset-nyte-bg",
        className
      )}
    >
      {initials(displayName, email)}
    </Link>
  );
}
