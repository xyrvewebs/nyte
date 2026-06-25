import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";

const STEPS = [
  {
    number: "01",
    title: "Choose your tier",
    description:
      "Silver, Gold, Platinum, or Diamond — each one inherits everything below it, plus more.",
  },
  {
    number: "02",
    title: "Reserve, request, or redeem",
    description: "Book a table, message concierge, or claim a discount — all from your account.",
  },
  {
    number: "03",
    title: "Go out, earn NYTECoin",
    description: "Every night out earns rewards at your tier's multiplier, automatically.",
  },
] as const;

export function HowItWorks() {
  return (
    <Section id="how-it-works" className="border-t border-nyte-border">
      <Container>
        <SectionHeading eyebrow="How it works" title="Three steps to a better night" />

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
      </Container>
    </Section>
  );
}
