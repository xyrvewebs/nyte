import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { ActivityFeed } from "./activity-feed";

export default async function ActivityPage() {
  const user = await getSessionUser();
  const supabase = await createClient();

  const { data } = await supabase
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
        <ActivityFeed initialNotifications={data ?? []} />
      </div>
    </Container>
  );
}
