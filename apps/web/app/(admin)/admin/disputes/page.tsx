import { createClient } from "@/lib/supabase/server";
import { getDemoRole } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { AdminNav } from "../admin-nav";
import { ResolveDisputeForm } from "./resolve-dispute-form";
import { DEMO_DISPUTES } from "@/lib/demo/fixtures";

export default async function AdminDisputesPage() {
  const isDemo = (await getDemoRole()) === "admin";
  const supabase = await createClient();
  const { data: disputes } = isDemo
    ? { data: DEMO_DISPUTES }
    : await supabase
        .from("disputes")
        .select("*")
        .order("created_at", { ascending: false });

  const open = (disputes ?? []).filter((d) => d.status === "open" || d.status === "investigating");
  const closed = (disputes ?? []).filter((d) => d.status === "resolved" || d.status === "rejected");

  return (
    <Container className="py-16">
      <h1 className="font-display text-2xl text-nyte-offwhite">Disputes</h1>
      <div className="mt-4">
        <AdminNav />
      </div>

      <Card className="mt-8">
        <h2 className="font-display text-lg text-nyte-offwhite">Open</h2>
        {open.length === 0 ? (
          <p className="mt-3 text-sm text-nyte-muted">No open disputes.</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {open.map((dispute) => (
              <ResolveDisputeForm key={dispute.id} dispute={dispute} />
            ))}
          </ul>
        )}
      </Card>

      <Card className="mt-8">
        <h2 className="font-display text-lg text-nyte-offwhite">Closed</h2>
        {closed.length === 0 ? (
          <p className="mt-3 text-sm text-nyte-muted">No closed disputes.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {closed.map((dispute) => (
              <li key={dispute.id} className="rounded-xl border border-nyte-border p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-nyte-offwhite">{dispute.reason}</span>
                  <span className="text-xs capitalize text-nyte-muted">{dispute.status}</span>
                </div>
                {dispute.resolution_note && (
                  <p className="mt-1 text-xs text-nyte-muted">{dispute.resolution_note}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </Container>
  );
}
