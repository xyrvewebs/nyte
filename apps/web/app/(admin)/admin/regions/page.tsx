import { createClient } from "@/lib/supabase/server";
import { getDemoRole } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { AdminNav } from "../admin-nav";
import { RegionForm } from "./region-form";
import { DEMO_REGIONS } from "@/lib/demo/fixtures";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/watermelon/table";

export default async function AdminRegionsPage() {
  const isDemo = (await getDemoRole()) === "admin";
  const supabase = await createClient();
  const { data: regions } = isDemo
    ? { data: DEMO_REGIONS }
    : await supabase
        .from("regions")
        .select("*")
        .order("name", { ascending: true });

  return (
    <Container size="narrow" className="py-16">
      <h1 className="font-display text-2xl text-nyte-offwhite">Regions</h1>
      <p className="mt-2 text-sm text-nyte-muted">
        Reference data for future region-gated features — nothing in the app reads this yet.
      </p>
      <div className="mt-4">
        <AdminNav />
      </div>

      <Card className="mt-8">
        <h2 className="font-display text-lg text-nyte-offwhite">Add a region</h2>
        <div className="mt-4">
          <RegionForm />
        </div>
      </Card>

      <Card className="mt-8">
        <h2 className="font-display text-lg text-nyte-offwhite">Existing regions</h2>
        {!regions || regions.length === 0 ? (
          <p className="mt-3 text-sm text-nyte-muted">No regions yet.</p>
        ) : (
          <div className="-mx-6 mt-4 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Region</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {regions.map((region) => (
                  <RegionForm key={region.id} region={region} />
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
    </Container>
  );
}
