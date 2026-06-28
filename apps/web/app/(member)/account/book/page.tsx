import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { BookingForm } from "./booking-form";
import { BookingsList } from "../bookings-list";

const COMING_SOON: { type: string; label: string }[] = [
  { type: "transport", label: "Transportation" },
  { type: "beauty", label: "Beauty / barber" },
  { type: "event", label: "Events" },
];

export default async function BookPage() {
  const user = await getSessionUser();
  const supabase = await createClient();

  const { data: vendors } = await supabase
    .schema("app")
    .rpc("list_public_vendors", { p_category: "restaurant" });

  const { data: bookings } = await supabase
    .from("bookings")
    .select("*")
    .eq("user_id", user!.id)
    .order("scheduled_for", { ascending: false });

  const vendorIds = Array.from(new Set((bookings ?? []).map((b) => b.vendor_id)));
  const { data: vendorRows } = vendorIds.length
    ? await supabase.from("vendors").select("id, name").in("id", vendorIds)
    : { data: [] as { id: string; name: string }[] };
  const vendorsById = new Map((vendorRows ?? []).map((v) => [v.id, v]));

  return (
    <Container size="narrow" className="py-16">
      <h1 className="font-display text-2xl text-nyte-offwhite">Book a table</h1>
      <p className="mt-2 text-sm text-nyte-muted">
        Restaurant reservations are available now. More categories are coming soon.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <span className="rounded-full border border-nyte-gold bg-nyte-gold/10 px-4 py-1.5 text-xs text-nyte-gold">
          Restaurant
        </span>
        {COMING_SOON.map((c) => (
          <span
            key={c.type}
            className="cursor-not-allowed rounded-full border border-nyte-border px-4 py-1.5 text-xs text-nyte-muted opacity-60"
          >
            {c.label} — coming soon
          </span>
        ))}
      </div>

      <div className="mt-8 space-y-8">
        {vendors && vendors.length > 0 ? (
          <BookingForm vendors={vendors} />
        ) : (
          <Card>
            <p className="text-sm text-nyte-muted">
              No restaurants are available at your membership tier yet.
            </p>
          </Card>
        )}

        <BookingsList bookings={bookings ?? []} vendorsById={vendorsById} />
      </div>
    </Container>
  );
}
