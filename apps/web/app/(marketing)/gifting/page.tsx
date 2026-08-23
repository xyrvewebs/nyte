import { getSessionUserFast } from "@/lib/auth/roles";
import { PageHero } from "@/components/marketing/page-hero";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { NoticeCard } from "@/components/marketing/notice-card";
import { Button } from "@/components/ui/button";

const STEPS = [
  {
    number: "01",
    title: "Start the pool",
    description:
      "Pick who it's for, the occasion, and a target amount. We generate a shareable link and a QR code.",
  },
  {
    number: "02",
    title: "Friends chip in",
    description:
      "Anyone with the link can contribute — card, Apple Pay, or Google Pay. No account needed to give.",
  },
  {
    number: "03",
    title: "They scan, not pay",
    description:
      "The recipient shows the QR code at a participating venue and walks away having paid nothing — NYTE settles with the venue afterward.",
  },
] as const;

export default async function GiftingPage() {
  const user = await getSessionUserFast();
  const ctaHref = user ? "/gifting/new" : "/sign-up";

  return (
    <>
      <PageHero
        eyebrow="Gifting"
        title="Pool a night out. They never see the bill."
        description="A group of friends funds a night for someone else — the recipient redeems it at the venue and pays nothing. NYTE settles with the venue afterward."
      />

      <Section className="border-t border-nyte-border">
        <Container>
          <SectionHeading eyebrow="How it works" title="Three steps, no app required for guests" />

          <ol className="mt-16 grid grid-cols-1 gap-12 sm:grid-cols-3 sm:gap-8">
            {STEPS.map((step, index) => (
              <li key={step.number} className="relative text-center sm:text-left">
                <span className="font-display text-4xl text-nyte-gold/70">{step.number}</span>
                <h3 className="mt-4 font-display text-xl text-nyte-offwhite">{step.title}</h3>
                <p className="mt-3 text-sm text-nyte-muted">{step.description}</p>

                {index < STEPS.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute right-[-1rem] top-5 hidden h-px w-8 bg-gradient-to-r from-nyte-gold/60 to-transparent sm:block"
                  />
                )}
              </li>
            ))}
          </ol>

          <div className="mt-16 text-center">
            <Button href={ctaHref} size="lg">
              Give a night out
            </Button>
          </div>
        </Container>
      </Section>

      <Section className="border-t border-nyte-border">
        <Container size="narrow">
          <NoticeCard title="Where the money goes">
            <p>
              Contributions are held in escrow until the recipient redeems them — they&apos;re not a
              balance in anyone&apos;s personal account, and the organizer can&apos;t withdraw them either.
            </p>
            <p>
              When the recipient scans the QR code at a participating venue, NYTE settles
              directly with that venue out of the pooled funds. The recipient never enters a
              card and never sees a bill.
            </p>
          </NoticeCard>
        </Container>
      </Section>
    </>
  );
}
