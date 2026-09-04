// Hand-built, not fetched — Watermelon's registry has no plain stat-tile
// component servable right now (budget-card is the closest match, but it's
// a whole month-picker + spend-breakdown + transactions widget, not a small
// KPI number; adapting it down would mean rewriting most of it anyway).
// Extends the existing (intentionally thin) components/ui/stat.tsx with an
// icon slot and an optional trend indicator, on the existing Card primitive
// — this is what vendor-analytics' 4 numbers and an admin KPI row would use.
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/watermelon-utils";

export function KpiTile({
  icon,
  value,
  label,
  trend,
}: {
  icon?: ReactNode;
  value: string;
  label: string;
  trend?: { direction: "up" | "down"; value: string };
}) {
  return (
    <Card className="flex items-start gap-4">
      {icon && (
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-card bg-nyte-surface-raised text-nyte-gold">
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <p className="font-display text-2xl tabular-nums text-nyte-offwhite">{value}</p>
        <p className="mt-1 text-xs text-nyte-muted">{label}</p>
        {trend && (
          <p
            className={cn(
              "mt-1.5 text-xs font-medium",
              trend.direction === "up" ? "text-emerald-400" : "text-red-400"
            )}
          >
            {trend.direction === "up" ? "▲" : "▼"} {trend.value}
          </p>
        )}
      </div>
    </Card>
  );
}
