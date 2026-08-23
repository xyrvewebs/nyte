import { PageHero } from "@/components/marketing/page-hero";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { MultiplierGrid } from "@/components/marketing/multiplier-grid";
import { IconGrid } from "@/components/marketing/icon-grid";
import { NoticeCard } from "@/components/marketing/notice-card";
import { ClosingCta } from "@/components/marketing/closing-cta";
import { TicketIcon, TransportIcon } from "@/components/icons/bundle-icons";
import {
  DrinkIcon,
  RestaurantIcon,
  HotelIcon,
  FlightIcon,
  CruiseIcon,
} from "@/components/icons/marketing-icons";

const REDEMPTION_ITEMS = [
  { icon: DrinkIcon, title: "Drinks", description: "Cover the bar tab at participating venues." },
  {
    icon: RestaurantIcon,
    title: "Restaurants",
    description: "Put NYTECoin toward the check at member restaurants.",
  },
  { icon: HotelIcon, title: "Hotels", description: "Apply it to a room at partner hotels." },
  {
    icon: TransportIcon,
    title: "Rideshare credit",
    description: "Get to and from the night out for less.",
  },
  {
    icon: TicketIcon,
    title: "Event tickets",
    description: "Redeem toward shows, parties, and pop-ups.",
  },
  { icon: FlightIcon, title: "Flights", description: "Put it toward your next trip out of town." },
  { icon: CruiseIcon, title: "Cruises", description: "Redeemable with our cruise partners." },
] as const;

export default function NytecoinPage() {
  return (
    <>
      <PageHero
        eyebrow="NYTECoin"
        title="Earn the night, never buy it."
        description="NYTECoin is NYTE's loyalty currency — earned automatically through membership activity, redeemable for real experiences. There's no purchase path. There never will be."
      />

      <Section className="border-t border-nyte-border">
        <Container>
          <SectionHeading
            eyebrow="Earn"
            title="A multiplier for every tier"
            description="Reservations, tickets, and concierge bookings earn NYTECoin automatically — the higher your tier, the faster it adds up."
          />
          <MultiplierGrid />
        </Container>
      </Section>

      <Section className="border-t border-nyte-border">
        <Container>
          <SectionHeading
            eyebrow="Redeem"
            title="Spend it on the next one"
            description="NYTECoin redeems for real experiences across our vendor network."
          />
          <IconGrid items={REDEMPTION_ITEMS} />
        </Container>
      </Section>

      <Section className="border-t border-nyte-border">
        <Container size="narrow">
          <NoticeCard title="What NYTECoin is — and isn't">
            <p>
              NYTECoin is a loyalty rewards currency, not a cryptocurrency, security, or
              investment. It has no cash value, cannot be purchased, sold, or transferred, and
              carries no expectation of profit, interest, or appreciation.
            </p>
            <p>
              It&apos;s earned automatically through membership activity and redeemable only for
              experiences within NYTE&apos;s vendor network — that&apos;s the whole mechanism, start to
              finish.
            </p>
          </NoticeCard>
        </Container>
      </Section>

      <ClosingCta />
    </>
  );
}
