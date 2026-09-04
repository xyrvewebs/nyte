import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser, getDemoRole } from "@/lib/auth/roles";
import { PlanPicker } from "../plan-picker";

const TIER_FEATURES: Record<string, { label: string; tiers: string[] }[]> = {
  silver: [
    { label: "NYTECoin rewards (1×)", tiers: ["silver", "gold", "platinum", "diamond"] },
    { label: "Partner discounts", tiers: ["silver", "gold", "platinum", "diamond"] },
    { label: "Event access", tiers: ["silver", "gold", "platinum", "diamond"] },
    { label: "Gift nights", tiers: ["silver", "gold", "platinum", "diamond"] },
    { label: "Priority reservations", tiers: ["gold", "platinum", "diamond"] },
    { label: "NYTECoin 2× multiplier", tiers: ["gold", "platinum", "diamond"] },
    { label: "Concierge service", tiers: ["platinum", "diamond"] },
    { label: "NYTECoin 3–5× multiplier", tiers: ["platinum", "diamond"] },
    { label: "Diamond VIP access", tiers: ["diamond"] },
  ],
};

const TIERS_DISPLAY = [
  {
    tier: "silver",
    monthly: 9.99,
    annual: 99,
    tagline: "Start experiencing NYTE",
    highlight: false,
  },
  {
    tier: "gold",
    monthly: 24.99,
    annual: 249,
    tagline: "Priority access + 2× coins",
    highlight: false,
  },
  {
    tier: "platinum",
    monthly: 59.99,
    annual: 599,
    tagline: "Concierge + 3× coins",
    highlight: true,
  },
  {
    tier: "diamond",
    monthly: 199.99,
    annual: 1999,
    tagline: "The full NYTE experience",
    highlight: false,
  },
] as const;

const TIER_COLOR: Record<string, string> = {
  silver: "text-nyte-silver",
  gold: "text-nyte-gold",
  platinum: "text-nyte-platinum",
  diamond: "text-nyte-diamond",
};
const TIER_BORDER: Record<string, string> = {
  silver: "border-nyte-silver/30",
  gold: "border-nyte-gold/40",
  platinum: "border-nyte-platinum/40",
  diamond: "border-nyte-diamond/40",
};
const TIER_BG: Record<string, string> = {
  silver: "bg-nyte-silver/5",
  gold: "bg-nyte-gold/8",
  platinum: "bg-nyte-platinum/8",
  diamond: "bg-nyte-diamond/8",
};

export default async function OnboardingPage() {
  // A demo member always has a tier (see DEMO_MEMBER_PROFILE), so onboarding
  // is never the right destination for them — send them to the dashboard
  // rather than letting the profile lookup below hang on a dead backend.
  if ((await getDemoRole()) !== null) redirect("/account");

  const user = await getSessionUser();
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("users")
    .select("current_tier, display_name")
    .eq("id", user!.id)
    .single();

  // Already a member — send them home
  if (profile?.current_tier) redirect("/account");

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", user!.id)
    .in("status", ["active", "trialing"])
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const firstName = profile?.display_name?.split(" ")[0] ?? null;

  return (
    <div className="min-h-screen bg-nyte-bg px-4 pb-24 pt-16 sm:px-8">
      <div className="mx-auto max-w-4xl">

        {/* Header */}
        <div className="mb-14 text-center">
          {/* Ambient gold glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 -z-10 h-96 w-96 -translate-x-1/2 rounded-full bg-nyte-gold/8 blur-3xl"
          />
          <p className="text-xs uppercase tracking-[0.2em] text-nyte-gold">Welcome to NYTE</p>
          <h1 className="mt-3 font-display text-4xl text-nyte-offwhite sm:text-5xl">
            {firstName ? `Good to have you, ${firstName}.` : "Good to have you."}
          </h1>
          <p className="mx-auto mt-4 max-w-md text-base text-nyte-muted">
            Choose a membership to unlock concierge access, venue discounts, NYTECoin rewards, and gift nights.
          </p>
        </div>

        {/* Tier cards */}
        <div className="mb-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TIERS_DISPLAY.map(({ tier, monthly, annual, tagline, highlight }) => (
            <div
              key={tier}
              className={`relative rounded-card-lg border p-5 transition-all duration-200 ${
                highlight
                  ? `${TIER_BORDER[tier]} ${TIER_BG[tier]} ring-1 ring-nyte-platinum/20`
                  : `${TIER_BORDER[tier]} ${TIER_BG[tier]}`
              }`}
            >
              {highlight && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-chip border border-nyte-platinum/40 bg-nyte-bg px-3 py-0.5 text-[10px] font-medium uppercase tracking-widest text-nyte-platinum">
                  Most popular
                </span>
              )}

              <p className={`font-display text-lg capitalize ${TIER_COLOR[tier]}`}>{tier}</p>
              <p className="mt-1 text-xs text-nyte-muted">{tagline}</p>

              <div className="mt-4">
                <span className="font-display text-2xl text-nyte-offwhite">
                  ${monthly.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </span>
                <span className="ml-1 text-xs text-nyte-muted">/mo</span>
              </div>
              <p className="mt-0.5 text-xs text-nyte-muted">
                or ${annual.toLocaleString("en-US")} /yr (2 months free)
              </p>

              {/* Feature bullets for this tier */}
              <ul className="mt-4 space-y-1.5">
                {TIER_FEATURES.silver
                  .filter((f) => f.tiers[0] === tier)
                  .map((f) => (
                    <li key={f.label} className={`text-xs ${TIER_COLOR[tier]}`}>
                      + {f.label}
                    </li>
                  ))}
                {tier !== "silver" && (
                  <li className="text-xs text-nyte-muted">+ everything below</li>
                )}
              </ul>
            </div>
          ))}
        </div>

        {/* Plan picker (does the actual checkout) */}
        <div className="mx-auto max-w-xl">
          <PlanPicker subscription={subscription ?? null} />
        </div>

        {/* Skip */}
        <p className="mt-8 text-center text-sm text-nyte-muted">
          Not ready yet?{" "}
          <Link
            href="/account"
            className="text-nyte-offwhite underline-offset-2 hover:underline"
          >
            Go to dashboard
          </Link>
        </p>

      </div>
    </div>
  );
}
