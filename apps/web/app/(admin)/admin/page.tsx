import { createClient } from "@/lib/supabase/server";
import { getDemoRole } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { VendorReviewRow } from "./vendor-review-row";
import { VendorSuspensionToggle } from "./vendor-suspension-toggle";
import { AdminNav } from "./admin-nav";
import { DEMO_PENDING_VENDORS, DEMO_ACTIVE_VENDORS } from "@/lib/demo/fixtures";

export default async function AdminDashboard() {
  const isDemo = (await getDemoRole()) === "admin";

  const [{ data: pendingVendors }, { data: activeVendors }] = isDemo
    ? [{ data: DEMO_PENDING_VENDORS }, { data: DEMO_ACTIVE_VENDORS }]
    : await (async () => {
        const supabase = await createClient();
        return Promise.all([
          supabase
            .from("vendors")
            .select("*")
            .eq("kyb_status", "pending")
            .order("created_at", { ascending: true }),
          supabase
            .from("vendors")
            .select("*")
            .eq("kyb_status", "verified")
            .order("name", { ascending: true }),
        ]);
      })();

  return (
    <Container className="py-16">
      <h1 className="font-display text-2xl text-nyte-offwhite">Admin console</h1>
      <div className="mt-4">
        <AdminNav />
      </div>

      <Card className="mt-8">
        <h2 className="font-display text-lg text-nyte-offwhite">Pending vendor review</h2>

        {!pendingVendors || pendingVendors.length === 0 ? (
          <p className="mt-3 text-sm text-nyte-muted">Nothing pending review.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {pendingVendors.map((vendor) => (
              <VendorReviewRow key={vendor.id} vendor={vendor} isDemoMode={isDemo} />
            ))}
          </ul>
        )}
      </Card>

      <Card className="mt-8">
        <h2 className="font-display text-lg text-nyte-offwhite">Verified vendors</h2>

        {!activeVendors || activeVendors.length === 0 ? (
          <p className="mt-3 text-sm text-nyte-muted">No verified vendors yet.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {activeVendors.map((vendor) => (
              <VendorSuspensionToggle key={vendor.id} vendor={vendor} isDemoMode={isDemo} />
            ))}
          </ul>
        )}
      </Card>
    </Container>
  );
}
