import { z } from "zod";
import { TIERS, BILLING_INTERVALS, VENDOR_CATEGORIES, BOOKING_TYPES } from "./types";

export const phoneSchema = z
  .string()
  .regex(/^\+[1-9]\d{6,14}$/, "Phone must be in E.164 format, e.g. +15551234567");

export const requestOtpSchema = z.object({
  phone: phoneSchema,
});

export const verifyOtpSchema = z.object({
  phone: phoneSchema,
  token: z.string().min(4),
});

export const createCheckoutSessionSchema = z.object({
  tier: z.enum(TIERS),
  interval: z.enum(BILLING_INTERVALS),
});

export type CreateCheckoutSessionInput = z.infer<typeof createCheckoutSessionSchema>;

export const changePlanSchema = z.object({
  tier: z.enum(TIERS),
  interval: z.enum(BILLING_INTERVALS),
});

export type ChangePlanInput = z.infer<typeof changePlanSchema>;

export const cancelSubscriptionSchema = z.object({
  cancel_at_period_end: z.boolean(),
});

export type CancelSubscriptionInput = z.infer<typeof cancelSubscriptionSchema>;

export const GIFT_DEADLINE_BEHAVIORS = ["activate_partial", "require_full"] as const;

export const createGiftSchema = z.object({
  recipient_name: z.string().min(1),
  recipient_contact: z.string().min(3),
  occasion: z.string().optional(),
  tier: z.enum(TIERS).optional(),
  target_amount: z.number().positive(),
  venue_lock: z.string().uuid().optional(),
  deadline: z.string().datetime().optional(),
  deadline_behavior: z.enum(GIFT_DEADLINE_BEHAVIORS).optional(),
  message: z.string().optional(),
});

export type CreateGiftInput = z.infer<typeof createGiftSchema>;

export const createGiftContributionSchema = z.object({
  gift_id: z.string().uuid(),
  amount: z.number().positive(),
  contributor_name: z.string().optional(),
  note: z.string().optional(),
});

export type CreateGiftContributionInput = z.infer<typeof createGiftContributionSchema>;

export const claimGiftSchema = z.object({
  gift_id: z.string().uuid(),
});

export type ClaimGiftInput = z.infer<typeof claimGiftSchema>;

export const declineGiftSchema = z.object({
  gift_id: z.string().uuid(),
});

export type DeclineGiftInput = z.infer<typeof declineGiftSchema>;

export const retargetGiftSchema = z.object({
  gift_id: z.string().uuid(),
  recipient_name: z.string().min(1),
  recipient_contact: z.string().min(3),
});

export type RetargetGiftInput = z.infer<typeof retargetGiftSchema>;

export const mintRedemptionTokenSchema = z.object({
  gift_id: z.string().uuid(),
});

export type MintRedemptionTokenInput = z.infer<typeof mintRedemptionTokenSchema>;

const hoursDaySchema = z.object({
  open: z.string().optional(),
  close: z.string().optional(),
  closed: z.boolean().optional(),
});

export const hoursSchema = z.record(z.string(), hoursDaySchema);

// Business identity fields from the vendor launch checklist. Limits mirror the
// CHECK constraints in migration 0065. Empty string = clear the field.
const vendorBusinessFields = {
  legal_name: z.string().trim().max(200).optional(),
  website_url: z
    .union([z.literal(""), z.string().trim().max(500).regex(/^https?:\/\/\S+\.\S+$/i, "Website must be a full http(s):// URL")])
    .optional(),
  support_phone: z.union([z.literal(""), phoneSchema]).optional(),
  addresses: z.array(z.string().trim().min(1).max(300)).max(20).optional(),
  bio: z.string().trim().max(500).optional(),
};

export const createVendorSchema = z.object({
  ...vendorBusinessFields,
  name: z.string().min(1),
  category: z.enum(VENDOR_CATEGORIES),
  tier_eligibility: z.array(z.enum(TIERS)),
  hours: hoursSchema.optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
});

export type CreateVendorInput = z.infer<typeof createVendorSchema>;

export const updateVendorSchema = z.object({
  ...vendorBusinessFields,
  name: z.string().min(1).optional(),
  category: z.enum(VENDOR_CATEGORIES).optional(),
  tier_eligibility: z.array(z.enum(TIERS)).optional(),
  hours: hoursSchema.optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  // Hero + up to 4 gallery photos (migration 0068). update-vendor also
  // requires new URLs to be in this vendor's vendor-photos folder.
  photo_urls: z.array(z.string().url()).max(5).optional(),
  logo_url: z.union([z.literal(""), z.string().url()]).optional(),
  resubmit: z.boolean().optional(),
  payout_schedule: z.enum(["manual", "daily", "weekly"]).optional(),
});

export type UpdateVendorInput = z.infer<typeof updateVendorSchema>;

export const inviteVendorStaffSchema = z.object({
  phone: phoneSchema,
});

export type InviteVendorStaffInput = z.infer<typeof inviteVendorStaffSchema>;

export const acceptVendorStaffInviteSchema = z.object({
  token: z.string().min(1),
});

export type AcceptVendorStaffInviteInput = z.infer<typeof acceptVendorStaffInviteSchema>;

export const reviewVendorKybSchema = z.object({
  vendor_id: z.string().uuid(),
  decision: z.enum(["verified", "rejected"]),
  note: z.string().optional(),
});

export type ReviewVendorKybInput = z.infer<typeof reviewVendorKybSchema>;

export const previewGiftRedemptionSchema = z.object({
  token: z.string().min(1),
});

export type PreviewGiftRedemptionInput = z.infer<typeof previewGiftRedemptionSchema>;

export const redeemGiftSchema = z.object({
  token: z.string().min(1),
  bill_amount: z.number().positive(),
});

export type RedeemGiftInput = z.infer<typeof redeemGiftSchema>;

export const createVendorOfferSchema = z.object({
  type: z.enum(["pct", "fixed"]),
  value: z.number().positive(),
  tier_target: z.enum(TIERS).optional(),
  active_from: z.string().datetime().optional(),
  active_to: z.string().datetime().optional(),
});

export type CreateVendorOfferInput = z.infer<typeof createVendorOfferSchema>;

export const deleteVendorOfferSchema = z.object({
  offer_id: z.string().uuid(),
});

export type DeleteVendorOfferInput = z.infer<typeof deleteVendorOfferSchema>;

export const createConciergeRequestSchema = z.object({
  category: z.string().min(1),
  details: z.string().optional(),
});

export type CreateConciergeRequestInput = z.infer<typeof createConciergeRequestSchema>;

export const createBookingSchema = z.object({
  vendor_id: z.string().uuid().optional(),
  type: z.enum(BOOKING_TYPES),
  scheduled_for: z.string().datetime(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export const completeBookingSchema = z.object({
  booking_id: z.string().uuid(),
  final_amount: z.number().positive(),
});

export type CompleteBookingInput = z.infer<typeof completeBookingSchema>;

export const redeemNytecoinSchema = z.object({
  catalog_item_id: z.string().uuid(),
  idempotency_key: z.string().uuid(),
});

export type RedeemNytecoinInput = z.infer<typeof redeemNytecoinSchema>;

export const setVendorSuspensionSchema = z.object({
  vendor_id: z.string().uuid(),
  suspended: z.boolean(),
});

export type SetVendorSuspensionInput = z.infer<typeof setVendorSuspensionSchema>;

export const adminCancelSubscriptionSchema = z.object({
  user_id: z.string().uuid(),
});

export type AdminCancelSubscriptionInput = z.infer<typeof adminCancelSubscriptionSchema>;

export const resolveDisputeSchema = z.object({
  dispute_id: z.string().uuid(),
  status: z.enum(["investigating", "resolved", "rejected"]),
  resolution_note: z.string().optional(),
});

export type ResolveDisputeInput = z.infer<typeof resolveDisputeSchema>;

export const adminRefundContributionSchema = z.object({
  contribution_id: z.string().uuid(),
});

export type AdminRefundContributionInput = z.infer<typeof adminRefundContributionSchema>;

export const upsertTierEntitlementSchema = z.object({
  tier: z.enum(TIERS),
  feature_key: z.string().min(1),
  value: z.unknown(),
});

export type UpsertTierEntitlementInput = z.infer<typeof upsertTierEntitlementSchema>;

export const updateVendorLeadStatusSchema = z.object({
  lead_id: z.string().uuid(),
  status: z.enum(["new", "contacted", "qualified", "rejected", "onboarded"]),
});

export type UpdateVendorLeadStatusInput = z.infer<typeof updateVendorLeadStatusSchema>;

// The public "partner with us" form (marketing site) inserts directly —
// vendor_leads has an anon-insert RLS policy for exactly this, same posture
// as cart_items/concierge_requests. Validated client-side before the insert.
export const createVendorLeadSchema = z.object({
  business_name: z.string().min(1, "Business name is required"),
  contact_name: z.string().optional(),
  contact_email: z.string().email("Enter a valid email"),
  contact_phone: phoneSchema.optional().or(z.literal("")),
  category: z.enum(VENDOR_CATEGORIES).optional(),
  city: z.string().optional(),
  notes: z.string().optional(),
});

export type CreateVendorLeadInput = z.infer<typeof createVendorLeadSchema>;

export const upsertRegionSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1),
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "slug must be lowercase letters, numbers, and hyphens"),
  active: z.boolean(),
});

export type UpsertRegionInput = z.infer<typeof upsertRegionSchema>;

export const createStoreItemSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  price: z.number().positive(),
});

export type CreateStoreItemInput = z.infer<typeof createStoreItemSchema>;

export const updateStoreItemSchema = z.object({
  item_id: z.string().uuid(),
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  price: z.number().positive().optional(),
  active: z.boolean().optional(),
});

export type UpdateStoreItemInput = z.infer<typeof updateStoreItemSchema>;

export const createOrderCheckoutSchema = z
  .object({
    is_gift: z.boolean(),
    recipient_name: z.string().min(1).optional(),
    recipient_contact: z.string().min(1).optional(),
  })
  .refine((data) => !data.is_gift || (data.recipient_name && data.recipient_contact), {
    message: "recipient_name and recipient_contact are required for a gift order",
  });

export type CreateOrderCheckoutInput = z.infer<typeof createOrderCheckoutSchema>;

export const updateOrderStatusSchema = z.object({
  order_id: z.string().uuid(),
  status: z.enum(["preparing", "ready", "fulfilled"]),
});

export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;

export const updateProfileSchema = z.object({
  display_name: z.string().min(1).max(80).optional(),
  city: z.string().min(1).max(80).optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const markNotificationReadSchema = z.object({
  notification_id: z.string().uuid(),
});

export type MarkNotificationReadInput = z.infer<typeof markNotificationReadSchema>;

// Mirrors parseDeal in supabase/functions/_shared/deals.ts and migration 0066.
const money = z.number().nonnegative().max(100000).multipleOf(0.01);

export const createDealSchema = z
  .object({
    headline: z.string().trim().min(1).max(80),
    whats_included: z.array(z.string().trim().min(1).max(120)).max(10).optional(),
    original_price: money.positive(),
    promo_price: money,
    inventory_cap: z.number().int().min(1).max(1_000_000).nullable().optional(),
    max_per_user: z.number().int().min(1).max(10),
    expires_at: z.string().datetime(),
    blackout_dates: z
      .array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/))
      .max(100)
      .optional(),
    min_age: z.number().int().min(1).max(99).nullable().optional(),
    booking_requirements: z.string().max(500).optional(),
    location_restrictions: z.string().max(500).optional(),
  })
  .refine((d) => d.promo_price < d.original_price, {
    message: "Promo price must be less than the original price",
    path: ["promo_price"],
  });

export type CreateDealInput = z.infer<typeof createDealSchema>;

export const updateDealSchema = z.object({
  deal_id: z.string().uuid(),
  active: z.boolean(),
});

export type UpdateDealInput = z.infer<typeof updateDealSchema>;

export const claimDealSchema = z.object({
  deal_id: z.string().uuid(),
  request_id: z.string().uuid(),
});

export type ClaimDealInput = z.infer<typeof claimDealSchema>;

export const redeemDealClaimSchema = z.object({
  code: z.string().regex(/^deal_[0-9a-f]{32}$/, "Invalid code"),
  local_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  confirm: z.boolean(),
});

export type RedeemDealClaimInput = z.infer<typeof redeemDealClaimSchema>;
