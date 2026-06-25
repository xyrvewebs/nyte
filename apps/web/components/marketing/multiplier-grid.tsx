import type { Tier } from "@nyte/shared";
import { TIERS } from "@nyte/shared";
import { Card } from "@/components/ui/card";
import { TierBadge } from "@/components/ui/tier-badge";

const MULTIPLIERS: Record<Tier, string> = {
  silver: "1x",
  gold: "2x",
  platinum: "3x",
  diamond: "5x",
};

export function MultiplierGrid() {
  return (
    <ul className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {TIERS.map((tier) => (
        <li key={tier}>
          <Card className="h-full text-center">
            <TierBadge tier={tier} />
            <p className="mt-5 font-display text-4xl text-nyte-gold">{MULTIPLIERS[tier]}</p>
            <p className="mt-2 text-sm text-nyte-muted">multiplier on NYTECoin earned</p>
          </Card>
        </li>
      ))}
    </ul>
  );
}
