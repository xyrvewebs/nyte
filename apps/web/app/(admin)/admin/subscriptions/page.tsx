import { createClient } from "@/lib/supabase/server";
import { getDemoRole } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AdminNav } from "../admin-nav";
import { CancelSubscriptionButton } from "./cancel-subscription-button";
import { DEMO_ADMIN_SUBSCRIPTIONS } from "@/lib/demo/fixtures";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/watermelon/table";

export default async function AdminSubscriptionsPage() {
  const isDemo = (await getDemoRole()) === "admin";
  const supabase = await createClient();
  const { data: subscriptions } = isDemo
    ? { data: DEMO_ADMIN_SUBSCRIPTIONS }
    : await supabase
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
          <div className="-mx-6 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Plan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subscriptions.map((sub) => (
                  <TableRow key={sub.id}>
                    <TableCell className="text-nyte-offwhite capitalize">
                      {sub.tier} · {sub.interval}
                    </TableCell>
                    <TableCell>
                      <Badge variant={sub.status === "active" ? "new" : "neutral"}>
                        {sub.status}
                      </Badge>
                      {sub.current_period_end && (
                        <p className="mt-0.5 text-xs text-nyte-muted">
                          renews/ends {new Date(sub.current_period_end).toLocaleDateString()}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-nyte-muted">{sub.user_id}</TableCell>
                    <TableCell className="text-right">
                      {(sub.status === "active" || sub.status === "trialing") && (
                        <CancelSubscriptionButton userId={sub.user_id} />
                      )}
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
