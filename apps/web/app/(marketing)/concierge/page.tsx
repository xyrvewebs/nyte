import { PageHero } from "@/components/marketing/page-hero";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { IconGrid } from "@/components/marketing/icon-grid";
import { NoticeCard } from "@/components/marketing/notice-card";
import { ClosingCta } from "@/components/marketing/closing-cta";
import { TierBadge } from "@/components/ui/tier-badge";
import { PrivateDiningIcon, YachtIcon, TravelIcon, HotelIcon, LoungeIcon } from "@/components/icons/marketing-icons";

const WHITE_GLOVE_ITEMS = [
  {
    icon: PrivateDiningIcon,
    title: "Private dining",
    description: "Chef's tables and private rooms arranged at the city's best kitchens.",
  },
  {
    icon: YachtIcon,
    title: "Yacht experiences",
    description: "Charters and on-the-water nights arranged end to end.",
  },
  {
    icon: TravelIcon,
    title: "Travel planning",
    description: "Itineraries, reservations, and logistics handled for you.",
  },
  {
    icon: HotelIcon,
    title: "Hotel upgrades",
    description: "Room upgrades and amenities at partner hotels.",
  },
  {
    icon: LoungeIcon,
    title: "Lounge access",
    description: "Members-only and airport lounge access where available.",
  },
] as const;

export default function ConciergePage() {
  return (
    <>
      <PageHero
        eyebrow="Platinum & Diamond"
        title="Your own concierge, on call."
        description="White-glove planning for the nights that need more than a reservation — included starting at Platinum."
      />

      <Section className="border-t border-nyte-border">
        <Container>
          <SectionHeading
            eyebrow="What concierge handles"
            title="Tell us what you want. We'll handle the rest."
          />
          <IconGrid items={WHITE_GLOVE_ITEMS} />
        </Container>
      </Section>

      <Section className="border-t border-nyte-border">
        <Container size="narrow" className="text-center">
          <SectionHeading
            eyebrow="Tier access"
            title="Included at Platinum, expanded at Diamond"
            description="Concierge access unlocks once you reach Platinum. Diamond members get the same white-glove service plus the broadest event eligibility on the platform."
          />
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <TierBadge tier="platinum" />
            <TierBadge tier="diamond" />
          </div>
        </Container>
      </Section>

      <Section className="border-t border-nyte-border">
        <Container size="narrow">
          <NoticeCard title="How to reach concierge">
            <p>
              Once you&apos;re Platinum or above, concierge requests are submitted directly from your
              account — no separate app, no phone tag. Tell us the occasion, the date, and what
              you have in mind, and concierge takes it from there.
            </p>
          </NoticeCard>
        </Container>
      </Section>

      <ClosingCta />
    </>
  );
}
