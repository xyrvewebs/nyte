import { getSupabaseAdmin } from "./supabaseAdmin.ts";

/** The interface exists for every booking type; only `restaurant` is implemented today. */
export class NotAvailableError extends Error {
  constructor(message = "This booking type isn't available yet") {
    super(message);
  }
}

type CreateBookingParams = {
  userId: string;
  userTier: string | null;
  vendorId?: string;
  scheduledFor: string;
};

type BookingProvider = {
  createBooking(
    admin: ReturnType<typeof getSupabaseAdmin>,
    params: CreateBookingParams
  ): Promise<Record<string, unknown>>;
};

const restaurantProvider: BookingProvider = {
  async createBooking(admin, { userId, userTier, vendorId, scheduledFor }) {
    if (!vendorId) throw new Error("vendor_id is required for restaurant bookings");

    // Re-validated server-side rather than trusted from the client — the
    // member may only have reached this vendor_id via the legitimate
    // browse flow (app.list_public_vendors), but a direct API call could
    // supply any id, so every constraint that flow already enforced gets
    // checked again here.
    const { data: vendor, error: vendorErr } = await admin
      .from("vendors")
      .select("id, category, kyb_status, tier_eligibility, suspended_at")
      .eq("id", vendorId)
      .single();
    if (vendorErr || !vendor) throw new Error("Vendor not found");
    if (vendor.category !== "restaurant") throw new Error("Vendor is not a restaurant");
    if (vendor.kyb_status !== "verified") throw new Error("Vendor is not yet verified");
    if (vendor.suspended_at) throw new Error("This vendor is currently suspended");
    if (!userTier || !vendor.tier_eligibility.includes(userTier)) {
      throw new Error("This venue isn't available at your membership tier");
    }

    const { data: booking, error: insertErr } = await admin
      .from("bookings")
      .insert({
        user_id: userId,
        vendor_id: vendorId,
        type: "restaurant",
        scheduled_for: scheduledFor,
      })
      .select()
      .single();
    if (insertErr) throw insertErr;
    return booking;
  },
};

const notAvailableProvider: BookingProvider = {
  async createBooking() {
    throw new NotAvailableError();
  },
};

export const BOOKING_PROVIDERS: Record<string, BookingProvider> = {
  restaurant: restaurantProvider,
  transport: notAvailableProvider,
  beauty: notAvailableProvider,
  event: notAvailableProvider,
};
