import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { VendorReviewRow } from "./vendor-review-row";

export default async function AdminDashboard() {
  const supabase = await createClient();
  const { data: pendingVendors } = await supabase
    .from("vendors")
    .select("*")
    .eq("kyb_status", "pending")
    .order("created_at", { ascending: true });

  return (
    <Container className="py-16">
      <h1 className="font-display text-2xl text-nyte-offwhite">Admin console</h1>
      <p className="mt-2 text-sm text-nyte-muted">
        Dispute resolution and entitlement editing ship in Phase 1+.
      </p>

      <Card className="mt-8">
        <h2 className="font-display text-lg text-nyte-offwhite">Pending vendor review</h2>

        {!pendingVendors || pendingVendors.length === 0 ? (
          <p className="mt-3 text-sm text-nyte-muted">Nothing pending review.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {pendingVendors.map((vendor) => (
              <VendorReviewRow key={vendor.id} vendor={vendor} />
            ))}
          </ul>
        )}
      </Card>
    </Container>
  );
}
