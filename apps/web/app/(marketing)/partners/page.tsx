import { PageHero } from "@/components/marketing/page-hero";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { IconGrid } from "@/components/marketing/icon-grid";
import { PartnerLeadForm } from "./partner-lead-form";
import {
  ConciergeIcon,
  ReservationIcon,
  DiscountIcon,
  RewardsIcon,
} from "@/components/icons/bundle-icons";

const BENEFITS = [
  {
    icon: ReservationIcon,
    title: "Bookings straight to your calendar",
    description: "Reservations and event tickets come from a paying membership base — no ad spend to fill a table.",
  },
  {
    icon: DiscountIcon,
    title: "No cost to list",
    description: "There's no listing fee. NYTE settles with you per reservation, redemption, or ticket sold.",
  },
  {
    icon: ConciergeIcon,
    title: "Concierge pipeline",
    description: "Get recommended directly by concierge for Platinum and Diamond members planning a night out.",
  },
  {
    icon: RewardsIcon,
    title: "You set the terms",
    description: "Choose which tiers can book you and your own hours — nothing is auto-booked without your confirmation.",
  },
] as const;

export default function PartnersPage() {
  return (
    <>
      <PageHero
        eyebrow="Partners"
        title="Partner your venue with NYTE."
        description="Join the vendor network our members already trust for nightlife, dining, stays, and events."
      />

      <Section className="border-t border-nyte-border">
        <Container>
          <SectionHeading
            eyebrow="Why partner with us"
            title="A membership base that already spends"
          />
          <IconGrid items={BENEFITS} />
        </Container>
      </Section>

      <Section className="border-t border-nyte-border">
        <Container size="narrow">
          <SectionHeading
            eyebrow="Get started"
            title="Tell us about your venue"
            description="Submit your details below — our partnerships team reviews every application."
          />
          <div className="mt-12">
            <PartnerLeadForm />
          </div>
        </Container>
      </Section>
    </>
  );
}
