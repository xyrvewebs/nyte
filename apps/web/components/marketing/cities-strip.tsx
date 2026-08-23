import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { CityCard } from "./city-card";

const CITIES = [
  {
    name: "NYTE NY",
    status: "live",
    tagline: "Home base",
    description:
      "Our home base — concierge, reservations, event tickets, and the full vendor network are live today.",
  },
  {
    name: "Los Angeles",
    status: "soon",
    tagline: "Next up",
    description:
      "Launching next — the same concierge and vendor network landing on the West Coast.",
  },
  {
    name: "London",
    status: "soon",
    tagline: "First international market",
    description: "Our first market outside the US — in planning with local venue partners.",
  },
  {
    name: "Berlin",
    status: "soon",
    tagline: "Coming soon",
    description: "Rounding out our European footprint alongside London.",
  },
] as const;

export function CitiesStrip() {
  return (
    <Section className="border-t border-nyte-border">
      <Container>
        <h2 className="text-center text-xs font-medium uppercase tracking-[0.2em] text-nyte-muted">
          Where NYTE operates
        </h2>

        <div className="mx-auto mt-8 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4">
          {CITIES.map((city) => (
            <CityCard key={city.name} city={city} />
          ))}
        </div>
      </Container>
    </Section>
  );
}
