import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { AdminNav } from "../admin-nav";
import { CancelSubscriptionButton } from "./cancel-subscription-button";

export default async function AdminSubscriptionsPage() {
  const supabase = await createClient();
  const { data: subscriptions } = await supabase
    .from("subscriptions")
    .select("*")
    .order("started_at", { ascending: false });

  return (
    <Container className="py-16">
      <h1 className="font-display text-2xl text-nyte-offwhite">Subscriptions</h1>
      <div className="mt-4">
        <AdminNav />
      </div>

      <Card className="mt-8">
        {!subscriptions || subscriptions.length === 0 ? (
          <p className="text-sm text-nyte-muted">No subscriptions yet.</p>
        ) : (
          <ul className="space-y-3">
            {subscriptions.map((sub) => (
              <li
                key={sub.id}
                className="flex items-center justify-between rounded-xl border border-nyte-border p-4"
              >
                <div>
                  <p className="text-sm font-medium text-nyte-offwhite">
                    {sub.tier} · {sub.interval}
                  </p>
                  <p className="text-xs capitalize text-nyte-muted">
                    {sub.status}
                    {sub.current_period_end
                      ? ` · renews/ends ${new Date(sub.current_period_end).toLocaleDateString()}`
                      : ""}
                  </p>
                  <p className="mt-0.5 text-xs text-nyte-muted">user {sub.user_id}</p>
                </div>
                {(sub.status === "active" || sub.status === "trialing") && (
                  <CancelSubscriptionButton userId={sub.user_id} />
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </Container>
  );
}
