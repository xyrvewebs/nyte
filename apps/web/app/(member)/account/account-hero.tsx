import type { Database, Tier } from "@nyte/shared";
import { Button } from "@/components/ui/button";
import { TierBadge } from "@/components/ui/tier-badge";
import { TIER_GLOW_CLASS } from "@/components/ui/tier";
import { ManageBillingLink } from "./manage-billing-link";
import { CancelControl } from "./cancel-control";

type Subscription = Database["public"]["Tables"]["subscriptions"]["Row"];

export function AccountHero({
  subscription,
  currentTier,
  nytecoinBalance,
}: {
  subscription: Subscription | null;
  currentTier: Tier | null;
  nytecoinBalance: number;
}) {
  if (!currentTier) {
    return (
      <div className="nyte-glow-bg animate-fade-up rounded-2xl border border-nyte-gold/30 bg-nyte-surface-raised p-8 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05),0_20px_50px_-25px_rgba(0,0,0,0.7)]">
        <p className="font-display text-2xl text-nyte-offwhite">You&apos;re not a member yet</p>
        <p className="mt-2 max-w-md text-sm text-nyte-muted">
          Join NYTE to unlock concierge access, reservations, NYTECoin rewards, and more.
        </p>
        <Button href="/membership" size="md" className="mt-6">
          Become a member
        </Button>
      </div>
    );
  }

  const periodEnd = subscription?.current_period_end
    ? new Date(subscription.current_period_end).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <div
      className={`nyte-glow-bg animate-fade-up rounded-2xl border border-nyte-gold/30 bg-nyte-surface-raised shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05),0_20px_50px_-25px_rgba(0,0,0,0.7)] ${TIER_GLOW_CLASS[currentTier]}`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2">
        <div className="p-8">
          <TierBadge tier={currentTier} />
          {periodEnd && (
            <p className="mt-3 text-sm text-nyte-muted">
              {subscription?.cancel_at_period_end
                ? `Membership ends on ${periodEnd}`
                : `Renews on ${periodEnd}`}
            </p>
          )}
          <div className="mt-5 flex items-center gap-4">
            <ManageBillingLink />
            <CancelControl subscription={subscription} />
          </div>
        </div>

        <div className="border-t border-nyte-border bg-nyte-surface-overlay/60 p-8 sm:border-l sm:border-t-0 sm:rounded-r-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-nyte-muted">
            NYTECoin
          </p>
          <p className="mt-2 font-display text-4xl text-nyte-gold sm:text-5xl [text-shadow:0_0_24px_rgba(201,162,39,0.35)]">
            {nytecoinBalance.toLocaleString()}
          </p>
        </div>
      </div>

      {subscription?.cancel_at_period_end && (
        <p className="mx-8 mb-6 rounded-xl border border-nyte-gold/30 bg-nyte-gold/10 px-4 py-3 text-sm text-nyte-gold">
          Your membership is scheduled to end on {periodEnd}. You&apos;ll keep your benefits
          until then.
        </p>
      )}

      {subscription?.status === "past_due" && (
        <p className="mx-8 mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          Your last payment failed. Update your payment method to keep your benefits.
        </p>
      )}
    </div>
  );
}
