import { cn } from "@/lib/cn";

type BadgeVariant = "outline" | "promo" | "new" | "neutral";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  // Existing style (marketing eyebrow text) — stays the default so
  // hero.tsx / page-hero.tsx render identically with no variant passed.
  outline: "border-nyte-gold/40 bg-nyte-gold/10 text-nyte-gold",
  // Filled gold — for the one thing on a card that should win the eye
  // first (an active discount). Deliberately the only solid-gold chip.
  promo: "border-nyte-gold bg-nyte-gold text-black",
  // Quiet and neutral on purpose — an informational flag that
  // shouldn't compete with a promo chip for attention.
  new: "border-white/15 bg-white/5 text-nyte-offwhite",
  neutral: "border-nyte-border bg-white/5 text-nyte-muted",
};

export function Badge({
  variant = "outline",
  className,
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-chip border px-3 py-1 text-xs font-medium uppercase tracking-wider",
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

/** Star + numeric score — a layout, not just colored text, so it doesn't fit the generic Badge. */
export function RatingBadge({ value, className }: { value: number; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-chip border border-nyte-border bg-white/5 px-3 py-1 text-xs font-medium text-nyte-offwhite",
        className
      )}
    >
      <svg
        viewBox="0 0 20 20"
        fill="currentColor"
        className="h-3.5 w-3.5 text-nyte-gold"
        aria-hidden="true"
      >
        <path d="M10 1.5l2.6 5.6 6.1.6-4.6 4.2 1.3 6-5.4-3.1-5.4 3.1 1.3-6-4.6-4.2 6.1-.6L10 1.5z" />
      </svg>
      {value.toFixed(1)}
    </span>
  );
}
