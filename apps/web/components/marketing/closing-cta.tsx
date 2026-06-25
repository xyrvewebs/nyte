import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";

export function ClosingCta() {
  return (
    <Section className="relative overflow-hidden border-t border-nyte-border">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_100%,rgba(201,162,39,0.12),transparent_60%)]"
      />

      <Container className="relative text-center">
        <h2 className="mx-auto max-w-2xl font-display text-3xl text-nyte-offwhite sm:text-4xl">
          Your night is waiting.
        </h2>
        <p className="mx-auto mt-4 max-w-md text-nyte-muted">
          Join NYTE and let concierge, reservations, and rewards take care of the rest.
        </p>

        <div className="mt-10">
          <Button href="/membership" size="lg">
            Become a member
          </Button>
        </div>
      </Container>
    </Section>
  );
}
