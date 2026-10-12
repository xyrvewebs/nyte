import { createClient } from "@/lib/supabase/server";
import { getSessionUser, getDemoRole } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { VendorOnboardingForm } from "./vendor-onboarding-form";
import { VendorProfileEditor } from "./vendor-profile-editor";
import { StaffManager } from "./staff-manager";
import { PayoutsPanel } from "./payouts-panel";
import { OffersManager } from "./offers-manager";
import { DealsManager, type ClaimCounts } from "./deals-manager";
import { VendorAnalytics } from "./vendor-analytics";
import { UpcomingBookings } from "./upcoming-bookings";
import { StoreItemsManager } from "./store-items-manager";
import { OrdersPanel } from "./orders-panel";
import {
  DEMO_VENDOR_ROW,
  DEMO_VENDOR_STAFF,
  DEMO_PENDING_INVITES,
  DEMO_PAYOUTS,
  DEMO_VENDOR_OFFERS,
  DEMO_DEALS,
  DEMO_DEAL_CLAIM_ROWS,
  DEMO_BOOKINGS,
  DEMO_STORE_ITEMS,
  DEMO_ORDERS,
  DEMO_VENDOR_ID,
} from "@/lib/demo/fixtures";

// Server-side on purpose: a function exported from a "use client" module
// can't be called from this Server Component. "claimed" counts every claim
// (a redeemed one was claimed first).
function tallyClaims(rows: { deal_id: string; status: "claimed" | "redeemed" }[]): ClaimCounts {
  const counts: ClaimCounts = {};
  for (const r of rows) {
    const c = (counts[r.deal_id] ??= { claimed: 0, redeemed: 0 });
    c.claimed++;
    if (r.status === "redeemed") c.redeemed++;
  }
  return counts;
}

const KYB_BANNER: Record<string, { tone: "notice" | "default"; text: string }> = {
  pending: {
    tone: "notice",
    text: "Your venue is under review. We'll let you know once it's approved.",
  },
  rejected: {
    tone: "default",
    text: "Your venue profile was not approved. Update your details and resubmit below.",
  },
  verified: { tone: "default", text: "" },
  none: { tone: "default", text: "" },
};

export default async function VendorDashboard() {
  const isDemo = (await getDemoRole()) === "vendor";

  if (isDemo) {
    const vendor = DEMO_VENDOR_ROW;
    const upcomingBookings = DEMO_BOOKINGS.filter(
      (b) => b.vendor_id === DEMO_VENDOR_ID && ["requested", "confirmed"].includes(b.status)
    );
    const orders = DEMO_ORDERS.filter(
      (o) => o.vendor_id === DEMO_VENDOR_ID && ["paid", "preparing", "ready"].includes(o.status)
    );

    return (
      <Container className="py-16">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl text-nyte-offwhite">Vendor dashboard</h1>
          <Button href="/vendor/redeem" size="sm">
            Scan to redeem
          </Button>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <VendorProfileEditor vendor={vendor} />
            <DealsManager deals={DEMO_DEALS} claimCounts={tallyClaims(DEMO_DEAL_CLAIM_ROWS)} />
          </div>

          <div className="space-y-6">
            <UpcomingBookings bookings={upcomingBookings} />
            <OrdersPanel orders={orders} />
            <StoreItemsManager items={DEMO_STORE_ITEMS} />
            <PayoutsPanel vendor={vendor} payouts={DEMO_PAYOUTS} />
            <OffersManager offers={DEMO_VENDOR_OFFERS} />
            <VendorAnalytics />
            <StaffManager staff={DEMO_VENDOR_STAFF} pendingInvites={DEMO_PENDING_INVITES} />
          </div>
        </div>
      </Container>
    );
  }

  const user = await getSessionUser();
  const supabase = await createClient();

  const { data: vendor } = await supabase
    .from("vendors")
    .select("*")
    .eq("owner_id", user!.id)
    .maybeSingle();

  if (!vendor) {
    const { data: staffRow } = await supabase
      .from("vendor_staff")
      .select("vendor_id")
      .eq("user_id", user!.id)
      .maybeSingle();

    const [{ data: staffBookings }, { data: staffOrders }] = staffRow
      ? await Promise.all([
          supabase
            .from("bookings")
            .select("*")
            .eq("vendor_id", staffRow.vendor_id)
            .in("status", ["requested", "confirmed"])
            .order("scheduled_for", { ascending: true }),
          supabase
            .from("orders")
            .select("*")
            .eq("vendor_id", staffRow.vendor_id)
            .in("status", ["paid", "preparing", "ready"])
            .order("created_at", { ascending: true }),
        ])
      : [{ data: [] }, { data: [] }];

    return (
      <Container className="py-16">
        {staffRow ? (
          <div className="space-y-6">
            <Card>
              <h1 className="font-display text-2xl text-nyte-offwhite">Vendor dashboard</h1>
              <p className="mt-2 text-nyte-muted">You have scan-only staff access.</p>
              <Button href="/vendor/redeem" className="mt-6">
                Scan to redeem
              </Button>
            </Card>
            <UpcomingBookings bookings={staffBookings ?? []} />
            <OrdersPanel orders={staffOrders ?? []} />
          </div>
        ) : (
          <VendorOnboardingForm />
        )}
      </Container>
    );
  }

  const [
    { data: staff },
    { data: pendingInvites },
    { data: payouts },
    { data: offers },
    { data: upcomingBookings },
    { data: storeItems },
    { data: orders },
    { data: deals },
  ] = await Promise.all([
    supabase.from("vendor_staff").select("*").eq("vendor_id", vendor.id),
    supabase
      .from("vendor_staff_invites")
      .select("*")
      .eq("vendor_id", vendor.id)
      .is("accepted_at", null)
      .is("revoked_at", null)
      .order("created_at", { ascending: false }),
    supabase
      .from("payouts")
      .select("*")
      .eq("vendor_id", vendor.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("vendor_offers")
      .select("*")
      .eq("vendor_id", vendor.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("bookings")
      .select("*")
      .eq("vendor_id", vendor.id)
      .in("status", ["requested", "confirmed"])
      .order("scheduled_for", { ascending: true }),
    supabase
      .from("store_items")
      .select("*")
      .eq("vendor_id", vendor.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("orders")
      .select("*")
      .eq("vendor_id", vendor.id)
      .in("status", ["paid", "preparing", "ready"])
      .order("created_at", { ascending: true }),
    supabase
      .from("deals")
      .select("*")
      .eq("vendor_id", vendor.id)
      .order("created_at", { ascending: false }),
  ]);

  // ponytail: tallies rows client-side; switch to a count RPC if a vendor
  // passes tens of thousands of claims.
  const { data: claimRows } = deals?.length
    ? await supabase
        .from("deal_claims")
        .select("deal_id, status")
        .in(
          "deal_id",
          deals.map((d) => d.id)
        )
    : { data: [] };

  const banner = KYB_BANNER[vendor.kyb_status];

  return (
    <Container className="py-16">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl text-nyte-offwhite">Vendor dashboard</h1>
        {vendor.kyb_status === "verified" && (
          <Button href="/vendor/redeem" size="sm">
            Scan to redeem
          </Button>
        )}
      </div>

      {banner?.text && (
        <Card tone={banner.tone} className="mt-6">
          <p className="text-sm text-nyte-offwhite">{banner.text}</p>
        </Card>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <VendorProfileEditor vendor={vendor} />
          <DealsManager deals={deals ?? []} claimCounts={tallyClaims(claimRows ?? [])} />
        </div>

        <div className="space-y-6">
          <UpcomingBookings bookings={upcomingBookings ?? []} />
          <OrdersPanel orders={orders ?? []} />
          <StoreItemsManager items={storeItems ?? []} />
          <PayoutsPanel vendor={vendor} payouts={payouts ?? []} />
          <OffersManager offers={offers ?? []} />
          <VendorAnalytics />

          <StaffManager staff={staff ?? []} pendingInvites={pendingInvites ?? []} />
        </div>
      </div>
    </Container>
  );
}
