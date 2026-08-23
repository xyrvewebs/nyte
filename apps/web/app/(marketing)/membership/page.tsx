import { createClient } from "@/lib/supabase/server";
import { getSessionUserFast } from "@/lib/auth/roles";
import { withTimeout } from "@/lib/with-timeout";
import { PageHero } from "@/components/marketing/page-hero";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { TierGrid } from "./tier-grid";

export default async function MembershipPage() {
  const supabase = await createClient();

  const [user, entitlements] = await Promise.all([
    getSessionUserFast(),
    withTimeout(
      supabase
        .from("tier_entitlements")
        .select("*")
        .then((r) => r.data ?? []),
      2000,
      []
    ),
  ]);

  return (
    <>
      <PageHero
        eyebrow="Membership"
        title="One membership. Every night, taken care of."
        description="Concierge access, reservations, tickets, transportation, and NYTECoin rewards — pick the tier that fits how you go out."
      />

      <Section className="border-t border-nyte-border">
        <Container>
          <TierGrid entitlements={entitlements} isAuthenticated={Boolean(user)} />
        </Container>
      </Section>
    </>
  );
}
