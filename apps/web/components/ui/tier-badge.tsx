import type { Tier } from "@nyte/shared";
import { cn } from "@/lib/cn";
import { TIER_LABELS, TIER_TEXT_CLASS, TIER_BORDER_CLASS } from "./tier";

export function TierBadge({ tier, className }: { tier: Tier; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border bg-white/5 px-4 py-1.5",
        "text-xs font-medium uppercase tracking-wider",
        TIER_TEXT_CLASS[tier],
        TIER_BORDER_CLASS[tier],
        className
      )}
    >
      {TIER_LABELS[tier]}
    </span>
  );
}
