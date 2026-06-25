import { PageHero } from "@/components/marketing/page-hero";
import { FeatureRow } from "@/components/marketing/feature-row";
import { ClosingCta } from "@/components/marketing/closing-cta";
import { TiersIcon, GiftIcon } from "@/components/icons/marketing-icons";
import { ConciergeIcon, RewardsIcon } from "@/components/icons/bundle-icons";

export default function HowItWorksPage() {
  return (
    <>
      <PageHero
        eyebrow="How it works"
        title="From sign-up to last call."
        description="Four tiers, one bundle of access, rewards on every outing — and a flagship feature we're still building."
      />

      <FeatureRow
        eyebrow="01 — Membership"
        title="Pick a tier. Keep everything below it."
        description="Silver, Gold, Platinum, or Diamond — billed monthly or annually (two months free on annual). Every tier up inherits everything the one below it includes, plus more."
        bullets={[
          "Silver — $9.99/mo or $99/yr",
          "Gold — $24.99/mo or $249/yr",
          "Platinum — $59.99/mo or $599/yr",
          "Diamond — $199.99/mo or $1,999/yr",
        ]}
        icon={<TiersIcon className="h-12 w-12" />}
      />

      <FeatureRow
        eyebrow="02 — Access"
        title="Concierge, reservations, tickets — all in your account."
        description="Once you're a member, the bundle is just there: message concierge for VIP access, book priority reservations, claim event tickets, arrange transportation, beauty and barber appointments, and partner discounts — no separate apps or bookings."
        bullets={[
          "Higher tiers get reservation priority and broader event eligibility",
          "Concierge access unlocks at Platinum and Diamond",
          "Partner discounts apply automatically at checkout with vendors",
        ]}
        icon={<ConciergeIcon className="h-12 w-12" />}
        reverse
      />

      <FeatureRow
        eyebrow="03 — Rewards"
        title="Earn NYTECoin on every night out."
        description="Reservations, tickets, and concierge bookings earn NYTECoin automatically, at a multiplier set by your tier. It's loyalty value you earn through membership — never something you buy."
        bullets={[
          "Silver 1x · Gold 2x · Platinum 3x · Diamond 5x",
          "Redeemable for drinks, restaurants, hotels, rideshare, tickets, flights, and cruises",
        ]}
        icon={<RewardsIcon className="h-12 w-12" />}
      />

      <FeatureRow
        eyebrow="04 — Gifting"
        badge="Coming soon"
        title="Pool a night out for someone else."
        description="Our flagship feature: a group of friends pools money toward a night on the town for someone — the recipient redeems it with a QR code at a participating venue and pays nothing. We settle with the venue afterward, out of the pooled funds."
        bullets={[
          "No splitting the bill after the fact — it's funded before you arrive",
          "The recipient never sees a balance or a bill, just the night",
        ]}
        icon={<GiftIcon className="h-12 w-12" />}
        reverse
      />

      <ClosingCta />
    </>
  );
}
