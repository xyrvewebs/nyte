import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser, getDemoRole } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Database } from "@nyte/shared";
import { DEMO_BOOKINGS, DEMO_VENUES_BY_ID } from "@/lib/demo/fixtures";

type Booking = Database["public"]["Tables"]["bookings"]["Row"];

const TYPE_LABEL: Record<Booking["type"], string> = {
  restaurant: "Restaurant",
  nightlife: "Nightlife",
  beauty: "Beauty & Barber",
  transportation: "Transportation",
  hotel: "Hotel",
  event: "Event",
  other: "Other",
};

const STATUS_VARIANT: Record<Booking["status"], "outline" | "new" | "neutral"> = {
  requested: "neutral",
  confirmed: "outline",
  completed: "new",
  canceled: "neutral",
  no_show: "neutral",
};

const STATUS_LABEL: Record<Booking["status"], string> = {
  requested: "Requested",
  confirmed: "Confirmed",
  completed: "Completed",
  canceled: "Canceled",
  no_show: "No show",
};

function fmt(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function BookingsPage() {
  const isDemo = (await getDemoRole()) === "member";
  const user = await getSessionUser();
  const supabase = await createClient();

  const bookings = isDemo
    ? DEMO_BOOKINGS
    : (
        await supabase
          .from("bookings")
          .select("*")
          .eq("user_id", user!.id)
          .order("scheduled_for", { ascending: false })
      ).data;

  const vendorMap = new Map<string, string>();
  if (isDemo) {
    DEMO_VENUES_BY_ID.forEach((v) => vendorMap.set(v.id, v.name));
  } else {
    const vendorIds = [...new Set((bookings ?? []).map((b) => b.vendor_id).filter(Boolean))];
    if (vendorIds.length > 0) {
      const { data: vendors } = await supabase
        .from("vendors")
        .select("id, name")
        .in("id", vendorIds as string[]);
      (vendors ?? []).forEach((v) => vendorMap.set(v.id, v.name));
    }
  }

  const upcoming = (bookings ?? []).filter(
    (b) => new Date(b.scheduled_for) >= new Date() && b.status !== "canceled"
  );
  const past = (bookings ?? []).filter(
    (b) => new Date(b.scheduled_for) < new Date() || b.status === "canceled"
  );

  function BookingCard({ booking }: { booking: Booking }) {
    const venueName = booking.vendor_id ? vendorMap.get(booking.vendor_id) : null;
    return (
      <Card interactive={false} className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-display text-base text-nyte-offwhite">
              {venueName ?? TYPE_LABEL[booking.type]}
            </p>
            {venueName && (
              <span className="text-xs capitalize text-nyte-muted">
                {TYPE_LABEL[booking.type]}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-nyte-muted">{fmt(booking.scheduled_for)}</p>
          {booking.nytecoin_earned > 0 && (
            <p className="mt-1 text-xs text-nyte-gold">+{booking.nytecoin_earned} NC earned</p>
          )}
          {booking.final_amount && (
            <p className="mt-0.5 text-xs text-nyte-muted">
              Total: ${booking.final_amount.toFixed(2)}
            </p>
          )}
        </div>
        <Badge variant={STATUS_VARIANT[booking.status]}>{STATUS_LABEL[booking.status]}</Badge>
      </Card>
    );
  }

  return (
    <Container className="py-16">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl text-nyte-offwhite">Bookings</h1>
        <Link
          href="/account/concierge"
          className="rounded-chip border border-nyte-gold/30 bg-nyte-gold/8 px-4 py-2 text-sm font-medium text-nyte-gold transition-colors hover:bg-nyte-gold/15"
        >
          + New booking
        </Link>
      </div>

      {!bookings || bookings.length === 0 ? (
        <div className="mt-10">
          <Card>
            <p className="text-sm text-nyte-muted">No bookings yet.</p>
            <Link
              href="/account/concierge"
              className="mt-4 inline-block text-sm text-nyte-gold hover:underline"
            >
              Request a booking via concierge →
            </Link>
          </Card>
        </div>
      ) : (
        <div className="mt-10 space-y-12">
          {upcoming.length > 0 && (
            <section>
              <h2 className="mb-4 text-xs uppercase tracking-widest text-nyte-muted">
                Upcoming
              </h2>
              <div className="space-y-3">
                {upcoming.map((b) => (
                  <BookingCard key={b.id} booking={b} />
                ))}
              </div>
            </section>
          )}

          {past.length > 0 && (
            <section>
              <h2 className="mb-4 text-xs uppercase tracking-widest text-nyte-muted">Past</h2>
              <div className="space-y-3">
                {past.map((b) => (
                  <BookingCard key={b.id} booking={b} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </Container>
  );
}
