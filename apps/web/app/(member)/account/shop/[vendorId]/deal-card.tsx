import type { Database } from "@nyte/shared";
import { Badge } from "@/components/ui/badge";
import { ClaimDealButton } from "./claim-deal-button";

export type MemberDeal = Pick<
  Database["public"]["Tables"]["deals"]["Row"],
  | "id"
  | "headline"
  | "whats_included"
  | "original_price"
  | "promo_price"
  | "expires_at"
  | "blackout_dates"
  | "min_age"
  | "booking_requirements"
  | "location_restrictions"
>;

// blackout_dates are calendar dates ("2026-12-31"); format in UTC so they
// don't shift a day for viewers west of UTC.
const formatDay = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export function DealCard({ deal }: { deal: MemberDeal }) {
  const pctOff = Math.round((1 - deal.promo_price / deal.original_price) * 100);
  const hasFinePrint =
    deal.min_age != null ||
    deal.blackout_dates.length > 0 ||
    deal.booking_requirements ||
    deal.location_restrictions;

  return (
    <div className="rounded-card border border-nyte-gold/25 bg-nyte-surface p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          {pctOff > 0 && <Badge variant="promo">{pctOff}% off</Badge>}
          <h3 className="mt-3 font-display text-lg leading-snug text-nyte-offwhite">{deal.headline}</h3>
        </div>
        <div className="flex-shrink-0 text-right">
          <p className="text-lg font-medium text-nyte-gold">${deal.promo_price.toFixed(2)}</p>
          <p className="text-xs text-nyte-muted line-through">${deal.original_price.toFixed(2)}</p>
        </div>
      </div>

      {deal.whats_included.length > 0 && (
        <ul className="mt-4 space-y-1.5 text-sm text-nyte-muted">
          {deal.whats_included.map((item) => (
            <li key={item} className="flex gap-2">
              <span className="text-nyte-gold" aria-hidden="true">
                ·
              </span>
              {item}
            </li>
          ))}
        </ul>
      )}

      <p className="mt-4 text-xs text-nyte-muted">
        Pay at the venue · Ends {new Date(deal.expires_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
      </p>

      <div className="mt-4">
        <ClaimDealButton dealId={deal.id} />
      </div>

      {hasFinePrint && (
        <details className="mt-3 text-xs text-nyte-muted">
          <summary className="cursor-pointer text-nyte-offwhite/80 hover:text-nyte-gold">Fine print</summary>
          <ul className="mt-2 space-y-1">
            {deal.min_age != null && <li>Ages {deal.min_age}+ only.</li>}
            {deal.blackout_dates.length > 0 && (
              <li>Not valid on {deal.blackout_dates.map(formatDay).join(", ")}.</li>
            )}
            {deal.booking_requirements && <li>{deal.booking_requirements}</li>}
            {deal.location_restrictions && <li>{deal.location_restrictions}</li>}
          </ul>
        </details>
      )}
    </div>
  );
}
