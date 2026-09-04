import { createClient } from "@/lib/supabase/server";
import { getSessionUser, getDemoRole } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ConciergeRequestForm } from "./concierge-request-form";
import { ConciergeRequestsList } from "./concierge-requests-list";
import { DEMO_MEMBER_PROFILE, DEMO_CONCIERGE_REQUESTS } from "@/lib/demo/fixtures";

export default async function ConciergePage() {
  const isDemo = (await getDemoRole()) === "member";
  const user = await getSessionUser();
  const supabase = await createClient();

  const profile = isDemo
    ? DEMO_MEMBER_PROFILE
    : (
        await supabase
          .from("users")
          .select("current_tier")
          .eq("id", user!.id)
          .single()
      ).data;

  const currentTier = profile?.current_tier ?? null;

  const entitlement = isDemo
    ? { value: true }
    : (
        currentTier
          ? await supabase
              .from("tier_entitlements")
              .select("value")
              .eq("tier", currentTier)
              .eq("feature_key", "concierge_access")
              .maybeSingle()
          : { data: null }
      ).data;

  const hasAccess = entitlement?.value === true;

  if (!hasAccess) {
    return (
      <Container size="narrow" className="py-16">
        <Card>
          <h1 className="font-display text-2xl text-nyte-offwhite">Concierge</h1>
          <p className="mt-2 text-sm text-nyte-muted">
            Concierge access is included with Platinum and Diamond membership.
          </p>
          <Button href="/membership" variant="ghost" size="sm" className="mt-6">
            See membership tiers
          </Button>
        </Card>
      </Container>
    );
  }

  const requests = isDemo
    ? DEMO_CONCIERGE_REQUESTS
    : (
        await supabase
          .from("concierge_requests")
          .select("*")
          .eq("user_id", user!.id)
          .order("created_at", { ascending: false })
      ).data;

  return (
    <Container size="narrow" className="py-16">
      <h1 className="font-display text-2xl text-nyte-offwhite">Concierge</h1>
      <p className="mt-2 text-sm text-nyte-muted">
        Tell us what you need and a concierge agent will follow up.
      </p>

      <div className="mt-8 space-y-8">
        <ConciergeRequestForm />
        <ConciergeRequestsList requests={requests ?? []} />
      </div>
    </Container>
  );
}
