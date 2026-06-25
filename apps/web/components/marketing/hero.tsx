import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function Hero() {
  return (
    <Section className="relative overflow-hidden pt-40 sm:pt-48">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(201,162,39,0.14),transparent_60%)]"
      />

      <Container className="relative text-center">
        <Badge>Members-only access</Badge>

        <h1 className="mx-auto mt-8 max-w-3xl font-display text-5xl leading-tight text-nyte-offwhite sm:text-6xl md:text-7xl">
          Redefine your <span className="text-nyte-gold">night out.</span>
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-lg text-nyte-muted">
          Concierge access, reservations, tickets, transportation, and rewards — one membership,
          every night, taken care of.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button href="/membership" size="lg">
            Become a member
          </Button>
          <Button href="/how-it-works" variant="ghost" size="lg">
            How it works
          </Button>
        </div>
      </Container>
    </Section>
  );
}
