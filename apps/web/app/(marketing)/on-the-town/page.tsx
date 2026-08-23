import { PageHero } from "@/components/marketing/page-hero";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { CATALOG_ITEMS } from "./data";
import { SelectableItemCard } from "./selectable-item-card";
import { PackageBar } from "./package-bar";
import { FlowSteps } from "./flow-steps";

export default function OnTheTownBrowsePage() {
  return (
    <>
      <PageHero
        eyebrow="NYTE on the Town · Demo"
        title="Build a night, your way."
        description="Select an event, a store, and a product to see a mixed package move from browse to checkout."
      />

      <Section className="border-t border-nyte-border pb-32">
        <Container>
          <FlowSteps current="/on-the-town" />

          <div className="mt-8">
            <SectionHeading
              eyebrow="Pick any combination"
              title="One of each — mix and match freely"
              description="This is a representative sample, not the full catalog. Select any or all three to build your package."
            />
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CATALOG_ITEMS.map((item) => (
              <SelectableItemCard key={item.id} item={item} />
            ))}
          </div>
        </Container>
      </Section>

      <PackageBar />
    </>
  );
}
