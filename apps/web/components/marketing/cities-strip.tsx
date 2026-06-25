import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { cn } from "@/lib/cn";

const CITIES = [
  { name: "NYTE NY", status: "live" },
  { name: "Los Angeles", status: "soon" },
  { name: "London", status: "soon" },
  { name: "Berlin", status: "soon" },
] as const;

export function CitiesStrip() {
  return (
    <Section className="border-t border-nyte-border py-16 sm:py-20">
      <Container>
        <h2 className="text-center text-xs font-medium uppercase tracking-[0.2em] text-nyte-muted">
          Where NYTE operates
        </h2>

        <ul className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center divide-y divide-nyte-border sm:flex-nowrap sm:justify-between sm:divide-y-0">
          {CITIES.map((city) => (
            <li
              key={city.name}
              className="flex w-1/2 flex-col items-center gap-2 px-6 py-4 sm:w-auto sm:border-l sm:border-nyte-border sm:py-0 sm:first:border-l-0"
            >
              <span className="font-display text-xl text-nyte-offwhite sm:text-2xl">
                {city.name}
              </span>
              <span
                className={cn(
                  "text-[10px] font-medium uppercase tracking-wider",
                  city.status === "live" ? "text-nyte-gold" : "text-nyte-muted"
                )}
              >
                {city.status === "live" ? "Live now" : "Coming soon"}
              </span>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
