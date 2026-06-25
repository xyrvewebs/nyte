import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";

export function PageHero({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description: string;
}) {
  return (
    <Section className="relative overflow-hidden pt-40 sm:pt-48">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(201,162,39,0.14),transparent_60%)]"
      />

      <Container className="relative text-center">
        <Badge>{eyebrow}</Badge>

        <h1 className="mx-auto mt-8 max-w-3xl font-display text-4xl leading-tight text-nyte-offwhite sm:text-5xl md:text-6xl">
          {title}
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-nyte-muted">{description}</p>
      </Container>
    </Section>
  );
}
