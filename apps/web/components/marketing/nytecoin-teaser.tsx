import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RewardsIcon } from "@/components/icons/bundle-icons";

const MULTIPLIERS = [
  { tier: "Silver", multiplier: "1x" },
  { tier: "Gold", multiplier: "2x" },
  { tier: "Platinum", multiplier: "3x" },
  { tier: "Diamond", multiplier: "5x" },
] as const;

export function NytecoinTeaser() {
  return (
    <Section className="border-t border-nyte-border">
      <Container>
        <Card className="overflow-hidden">
          <div className="grid grid-cols-1 items-center gap-10 p-2 sm:p-6 lg:grid-cols-[1fr_auto]">
            <div>
              <div className="inline-flex items-center justify-center rounded-full border border-nyte-gold/40 bg-nyte-gold/10 p-3">
                <RewardsIcon className="h-7 w-7 text-nyte-gold" />
              </div>

              <h2 className="mt-6 font-display text-3xl text-nyte-offwhite sm:text-4xl">
                NYTECoin. Earned, never bought.
              </h2>

              <p className="mt-4 max-w-xl text-nyte-muted">
                Every reservation, ticket, and night out earns NYTECoin at your tier&apos;s
                multiplier — redeemable for drinks, restaurants, hotels, rideshare credit, event
                tickets, flights, and cruises. There&apos;s no purchase path. You only earn it.
              </p>

              <Button href="/nytecoin" variant="ghost" size="md" className="mt-8">
                See how rewards work
              </Button>
            </div>

            <dl className="grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-4 lg:grid-cols-2">
              {MULTIPLIERS.map(({ tier, multiplier }) => (
                <div key={tier} className="text-center lg:text-right">
                  <dt className="text-xs uppercase tracking-wider text-nyte-muted">{tier}</dt>
                  <dd className="mt-1 font-display text-2xl text-nyte-gold">{multiplier}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Card>
      </Container>
    </Section>
  );
}
