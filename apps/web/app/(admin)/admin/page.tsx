import { createClient } from "@/lib/supabase/server";
import { getDemoRole } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { VendorReviewRow } from "./vendor-review-row";
import { VendorSuspensionToggle } from "./vendor-suspension-toggle";
import { AdminNav } from "./admin-nav";
import { DEMO_PENDING_VENDORS, DEMO_ACTIVE_VENDORS } from "@/lib/demo/fixtures";
import { KpiTile } from "@/components/watermelon/kpi-tile";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/watermelon/table";
import { ReservationIcon, ConciergeIcon } from "@/components/icons/bundle-icons";
import { StorefrontIcon } from "@/components/icons/marketing-icons";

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

  const suspendedCount = (activeVendors ?? []).filter((v) => v.suspended_at !== null).length;

  return (
    <Container className="py-16">
      <h1 className="font-display text-2xl text-nyte-offwhite">Admin console</h1>
      <div className="mt-4">
        <AdminNav />
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <KpiTile
          icon={<ReservationIcon className="h-4 w-4" />}
          value={String((pendingVendors ?? []).length)}
          label="Pending review"
        />
        <KpiTile
          icon={<StorefrontIcon className="h-4 w-4" />}
          value={String((activeVendors ?? []).length)}
          label="Verified vendors"
        />
        <KpiTile
          icon={<ConciergeIcon className="h-4 w-4" />}
          value={String(suspendedCount)}
          label="Suspended"
        />
      </div>

      <Card className="mt-8">
        <h2 className="font-display text-lg text-nyte-offwhite">Pending vendor review</h2>

        {!pendingVendors || pendingVendors.length === 0 ? (
          <p className="mt-3 text-sm text-nyte-muted">Nothing pending review.</p>
        ) : (
          <div className="-mx-6 mt-4 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Venue</TableHead>
                  <TableHead className="text-right">Decision</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingVendors.map((vendor) => (
                  <VendorReviewRow key={vendor.id} vendor={vendor} isDemoMode={isDemo} />
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      <Card className="mt-8">
        <h2 className="font-display text-lg text-nyte-offwhite">Verified vendors</h2>

        {!activeVendors || activeVendors.length === 0 ? (
          <p className="mt-3 text-sm text-nyte-muted">No verified vendors yet.</p>
        ) : (
          <div className="-mx-6 mt-4 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Venue</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeVendors.map((vendor) => (
                  <VendorSuspensionToggle key={vendor.id} vendor={vendor} isDemoMode={isDemo} />
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
    </Container>
  );
}
