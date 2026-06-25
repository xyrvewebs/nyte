import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { IconGrid } from "@/components/marketing/icon-grid";
import {
  ConciergeIcon,
  ReservationIcon,
  TicketIcon,
  TransportIcon,
  BeautyIcon,
  RewardsIcon,
  DiscountIcon,
} from "@/components/icons/bundle-icons";

const BUNDLE_ITEMS = [
  {
    icon: ConciergeIcon,
    title: "Nightlife concierge",
    description: "A real person on call for VIP access, door lists, and last-minute plans.",
  },
  {
    icon: ReservationIcon,
    title: "Reservations",
    description: "Priority tables at the city's best restaurants, booked in your account.",
  },
  {
    icon: TicketIcon,
    title: "Event tickets",
    description: "Members-only and priority access to shows, parties, and pop-ups.",
  },
  {
    icon: TransportIcon,
    title: "Transportation",
    description: "Get there and back without thinking twice about it.",
  },
  {
    icon: BeautyIcon,
    title: "Beauty & barber",
    description: "Look the part before you walk in — appointments arranged for you.",
  },
  {
    icon: RewardsIcon,
    title: "NYTECoin rewards",
    description: "Earn loyalty currency on every night out — never bought, only earned.",
  },
  {
    icon: DiscountIcon,
    title: "Partner discounts",
    description: "Preferred rates across our vendor network, applied automatically.",
  },
] as const;

export function WhatsIncluded() {
  return (
    <Section className="border-t border-nyte-border">
      <Container>
        <SectionHeading
          eyebrow="Membership"
          title="Everything in the bundle"
          description="One membership, every part of the night — bundled in, no extra booking apps."
        />

        <IconGrid items={BUNDLE_ITEMS} />
      </Container>
    </Section>
  );
}
