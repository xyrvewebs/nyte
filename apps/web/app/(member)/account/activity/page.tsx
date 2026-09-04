import { createClient } from "@/lib/supabase/server";
import { getSessionUser, getDemoRole } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { ActivityFeed } from "./activity-feed";
import { DEMO_NOTIFICATIONS } from "@/lib/demo/fixtures";

export default async function ActivityPage() {
  const isDemo = (await getDemoRole()) === "member";
  const user = await getSessionUser();
  const supabase = await createClient();

  const { data } = isDemo
    ? { data: DEMO_NOTIFICATIONS }
    : await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(100);

  return (
    <Container size="narrow" className="py-16">
      <h1 className="font-display text-3xl text-nyte-offwhite">Activity</h1>
      <p className="mt-1 text-sm text-nyte-muted">Order updates, rewards, and gift activity.</p>
      <div className="mt-10">
        <ActivityFeed initialNotifications={data ?? []} disableRealtime={isDemo} />
      </div>
    </Container>
  );
}
