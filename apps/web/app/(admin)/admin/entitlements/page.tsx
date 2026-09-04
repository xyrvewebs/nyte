import { createClient } from "@/lib/supabase/server";
import { getDemoRole } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { AdminNav } from "../admin-nav";
import { EntitlementCell } from "./entitlement-cell";
import { DEMO_TIER_ENTITLEMENTS } from "@/lib/demo/fixtures";

const TIERS = ["silver", "gold", "platinum", "diamond"] as const;
const FEATURE_KEYS = [
  "discount_pct",
  "nytecoin_multiplier",
  "reservation_priority",
  "concierge_access",
  "event_eligibility",
] as const;

export default async function AdminEntitlementsPage() {
  const isDemo = (await getDemoRole()) === "admin";
  const supabase = await createClient();
  const { data: entitlements } = isDemo
    ? { data: DEMO_TIER_ENTITLEMENTS }
    : await supabase.from("tier_entitlements").select("*");

  const valueByKey = new Map(
    (entitlements ?? []).map((e) => [`${e.tier}:${e.feature_key}`, e.value])
  );

  return (
    <Container className="py-16">
      <h1 className="font-display text-2xl text-nyte-offwhite">Tier entitlements</h1>
      <p className="mt-2 text-sm text-nyte-muted">
        Includes NYTECoin earn rates — they&apos;re the <code>nytecoin_multiplier</code> row, not a
        separate system.
      </p>
      <div className="mt-4">
        <AdminNav />
      </div>

      <Card className="mt-8 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-nyte-border text-xs uppercase tracking-wider text-nyte-muted">
              <th className="py-2 pr-4">Feature</th>
              {TIERS.map((tier) => (
                <th key={tier} className="py-2 pr-4 capitalize">
                  {tier}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FEATURE_KEYS.map((featureKey) => (
              <tr key={featureKey} className="border-b border-nyte-border/50">
                <td className="py-3 pr-4 text-nyte-muted">{featureKey}</td>
                {TIERS.map((tier) => (
                  <td key={tier} className="py-3 pr-4">
                    <EntitlementCell
                      tier={tier}
                      featureKey={featureKey}
                      initialValue={valueByKey.get(`${tier}:${featureKey}`) ?? null}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </Container>
  );
}
