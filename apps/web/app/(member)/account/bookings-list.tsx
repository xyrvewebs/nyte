import type { Database } from "@nyte/shared";

type Booking = Database["public"]["Tables"]["bookings"]["Row"];

export function BookingsList({
  bookings,
  vendorsById,
}: {
  bookings: Booking[];
  vendorsById: Map<string, { id: string; name: string }>;
}) {
  return (
    <div>
      <h2 className="text-sm font-medium uppercase tracking-wider text-nyte-muted">Bookings</h2>

      {bookings.length === 0 ? (
        <p className="mt-3 text-sm text-nyte-muted">No bookings yet.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {bookings.map((booking) => (
            <li key={booking.id} className="text-sm">
              <div className="flex items-center justify-between">
                <span className="text-nyte-offwhite">
                  {vendorsById.get(booking.vendor_id)?.name ?? "Venue"}
                </span>
                <span className="text-xs capitalize text-nyte-muted">{booking.status}</span>
              </div>
              <p className="mt-0.5 flex items-center justify-between text-xs text-nyte-muted">
                <span className="capitalize">
                  {booking.type} · {new Date(booking.scheduled_for).toLocaleDateString()}
                </span>
                {booking.nytecoin_earned > 0 && (
                  <span className="text-nyte-gold">+{booking.nytecoin_earned}</span>
                )}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
