import type { Database, Tier, TierFeatureKey } from "@nyte/shared";
import { TIER_FEATURE_KEYS } from "@nyte/shared";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Entitlement = Database["public"]["Tables"]["tier_entitlements"]["Row"];

const FEATURE_LABELS: Record<TierFeatureKey, string> = {
  discount_pct: "Vendor discount",
  nytecoin_multiplier: "NYTECoin multiplier",
  reservation_priority: "Reservation priority",
  concierge_access: "Concierge access",
  event_eligibility: "Event eligibility",
};

function formatValue(key: TierFeatureKey, value: unknown): string {
  switch (key) {
    case "discount_pct":
      return `${value}% off`;
    case "nytecoin_multiplier":
      return `${value}x rewards`;
    case "reservation_priority":
      return typeof value === "string" ? value[0].toUpperCase() + value.slice(1) : String(value);
    case "concierge_access":
      return value ? "Included" : "Not included";
    case "event_eligibility":
      return Array.isArray(value) ? value.join(", ") : String(value);
    default:
      return String(value);
  }
}

export function BenefitsUnlocked({
  entitlements,
  currentTier,
}: {
  entitlements: Entitlement[];
  currentTier: Tier | null;
}) {
  if (!currentTier) {
    return (
      <Card>
        <h2 className="font-display text-lg text-nyte-offwhite">Member benefits</h2>
        <p className="mt-2 text-sm text-nyte-muted">
          Become a member to unlock concierge access, reservation priority, and NYTECoin rewards.
        </p>
        <Button href="/membership" variant="ghost" size="sm" className="mt-4">
          See membership tiers
        </Button>
      </Card>
    );
  }

  const valueByKey = new Map(
    entitlements.filter((e) => e.tier === currentTier).map((e) => [e.feature_key, e.value])
  );

  return (
    <Card>
      <h2 className="font-display text-lg text-nyte-offwhite">Benefits unlocked</h2>
      <ul className="mt-4 space-y-3">
        {TIER_FEATURE_KEYS.map((key) => (
          <li key={key} className="flex items-center justify-between text-sm">
            <span className="text-nyte-muted">{FEATURE_LABELS[key]}</span>
            <span className="font-medium text-nyte-offwhite">
              {formatValue(key, valueByKey.get(key))}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
