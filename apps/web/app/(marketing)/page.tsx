import { Hero } from "@/components/marketing/hero";
import { WhatsIncluded } from "@/components/marketing/whats-included";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { NytecoinTeaser } from "@/components/marketing/nytecoin-teaser";
import { CitiesStrip } from "@/components/marketing/cities-strip";
import { ClosingCta } from "@/components/marketing/closing-cta";

export default function MarketingHome() {
  return (
    <>
      <Hero />
      <WhatsIncluded />
      <HowItWorks />
      <NytecoinTeaser />
      <CitiesStrip />
      <ClosingCta />
    </>
  );
}
