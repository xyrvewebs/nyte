import { createClient } from "@/lib/supabase/server";
import { getDemoRole } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { AdminNav } from "../admin-nav";
import { LeadStatusSelect } from "./lead-status-select";
import { DEMO_VENDOR_LEADS, DEMO_GIFT_WAITLIST } from "@/lib/demo/fixtures";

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
          <ul className="mt-4 space-y-3">
            {leads.map((lead) => (
              <li
                key={lead.id}
                className="flex items-center justify-between rounded-xl border border-nyte-border p-4"
              >
                <div>
                  <p className="text-sm font-medium text-nyte-offwhite">{lead.business_name}</p>
                  <p className="text-xs text-nyte-muted">
                    {lead.contact_email}
                    {lead.contact_phone ? ` · ${lead.contact_phone}` : ""}
                    {lead.city ? ` · ${lead.city}` : ""}
                  </p>
                  {lead.notes && <p className="mt-1 text-xs text-nyte-muted">{lead.notes}</p>}
                </div>
                <LeadStatusSelect leadId={lead.id} initialStatus={lead.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="mt-8">
        <h2 className="font-display text-lg text-nyte-offwhite">Gift waitlist</h2>
        {!waitlist || waitlist.length === 0 ? (
          <p className="mt-3 text-sm text-nyte-muted">No waitlist signups yet.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {waitlist.map((entry) => (
              <li key={entry.id} className="text-sm text-nyte-offwhite">
                {entry.email}
                {entry.phone ? ` · ${entry.phone}` : ""}
                <span className="ml-2 text-xs text-nyte-muted">
                  {new Date(entry.created_at).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </Container>
  );
}
