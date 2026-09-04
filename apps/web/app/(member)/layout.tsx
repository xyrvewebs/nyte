import { requireRole, getDemoRole } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { MemberHeader } from "@/components/member-header";
import { DEMO_MEMBER_PROFILE, DEMO_NYTECOIN_LEDGER, DEMO_CART_ROWS, DEMO_NOTIFICATIONS } from "@/lib/demo/fixtures";

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  await requireRole("member");
  const demoRole = await getDemoRole();

  let cartCount = 0;
  let coinBalance = 0;
  let displayName: string | null = null;
  let email: string | null = null;
  let unreadNotifications = 0;

  if (demoRole === "member") {
    cartCount = DEMO_CART_ROWS.length;
    coinBalance = DEMO_NYTECOIN_LEDGER[0].balance_after;
    displayName = DEMO_MEMBER_PROFILE.display_name;
    email = DEMO_MEMBER_PROFILE.email;
    unreadNotifications = DEMO_NOTIFICATIONS.filter((n) => !n.read_at).length;
  } else {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const [{ count }, { data: profile }, { data: ledger }, { count: unreadCount }] = await Promise.all([
        supabase
          .from("cart_items")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id),
        supabase
          .from("users")
          .select("display_name, email")
          .eq("id", user.id)
          .single(),
        supabase
          .from("nytecoin_ledger")
          .select("balance_after")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1),
        supabase
          .from("notifications")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id)
          .is("read_at", null),
      ]);

      cartCount = count ?? 0;
      coinBalance = ledger?.[0]?.balance_after ?? 0;
      displayName = profile?.display_name ?? null;
      email = profile?.email ?? user.email ?? null;
      unreadNotifications = unreadCount ?? 0;
    }
  }

  return (
    <div className="min-h-screen bg-nyte-bg">
      <MemberHeader
        displayName={displayName}
        email={email}
        cartCount={cartCount}
        coinBalance={coinBalance}
        unreadNotifications={unreadNotifications}
        isDemoMode={demoRole === "member"}
      />
      <main>{children}</main>
    </div>
  );
}
