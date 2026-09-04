import { createClient } from "@/lib/supabase/server";
import { getDemoRole } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { AdminNav } from "../admin-nav";
import { LeadStatusSelect } from "./lead-status-select";
import { DEMO_VENDOR_LEADS, DEMO_GIFT_WAITLIST } from "@/lib/demo/fixtures";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/watermelon/table";

export default async function AdminLeadsPage() {
  const isDemo = (await getDemoRole()) === "admin";
  const supabase = await createClient();
  const [{ data: leads }, { data: waitlist }] = isDemo
    ? [{ data: DEMO_VENDOR_LEADS }, { data: DEMO_GIFT_WAITLIST }]
    : await Promise.all([
        supabase.from("vendor_leads").select("*").order("created_at", { ascending: false }),
        supabase.from("gift_waitlist").select("*").order("created_at", { ascending: false }),
      ]);

  return (
    <Container className="py-16">
      <h1 className="font-display text-2xl text-nyte-offwhite">Leads &amp; waitlist</h1>
      <div className="mt-4">
        <AdminNav />
      </div>

      <Card className="mt-8">
        <h2 className="font-display text-lg text-nyte-offwhite">Vendor leads</h2>
        {!leads || leads.length === 0 ? (
          <p className="mt-3 text-sm text-nyte-muted">No vendor leads yet.</p>
        ) : (
          <div className="-mx-6 mt-4 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Business</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leads.map((lead) => (
                  <TableRow key={lead.id}>
                    <TableCell>
                      <p className="font-medium text-nyte-offwhite">{lead.business_name}</p>
                      {lead.notes && <p className="mt-0.5 text-xs text-nyte-muted">{lead.notes}</p>}
                    </TableCell>
                    <TableCell className="text-xs text-nyte-muted">
                      {lead.contact_email}
                      {lead.contact_phone ? ` · ${lead.contact_phone}` : ""}
                      {lead.city ? ` · ${lead.city}` : ""}
                    </TableCell>
                    <TableCell className="text-right">
                      <LeadStatusSelect leadId={lead.id} initialStatus={lead.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      <Card className="mt-8">
        <h2 className="font-display text-lg text-nyte-offwhite">Gift waitlist</h2>
        {!waitlist || waitlist.length === 0 ? (
          <p className="mt-3 text-sm text-nyte-muted">No waitlist signups yet.</p>
        ) : (
          <div className="-mx-6 mt-4 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead className="text-right">Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {waitlist.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="text-nyte-offwhite">
                      {entry.email}
                      {entry.phone ? ` · ${entry.phone}` : ""}
                    </TableCell>
                    <TableCell className="text-right text-xs text-nyte-muted">
                      {new Date(entry.created_at).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
    </Container>
  );
}
