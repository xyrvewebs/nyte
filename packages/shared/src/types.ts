export const TIERS = ["silver", "gold", "platinum", "diamond"] as const;
export type Tier = (typeof TIERS)[number];

export const BILLING_INTERVALS = ["monthly", "annual"] as const;
export type BillingInterval = (typeof BILLING_INTERVALS)[number];

export const APP_ROLES = [
  "member",
  "organizer",
  "contributor",
  "recipient",
  "vendor",
  "vendor_staff",
  "concierge",
  "admin",
] as const;
export type AppRole = (typeof APP_ROLES)[number];

export const SUBSCRIPTION_STATUSES = [
  "trialing",
  "active",
  "past_due",
  "canceled",
  "incomplete",
  "incomplete_expired",
  "unpaid",
] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export const KYC_STATUSES = ["none", "pending", "verified", "rejected"] as const;
export type KycStatus = (typeof KYC_STATUSES)[number];

export const KYB_STATUSES = ["none", "pending", "verified", "rejected"] as const;
export type KybStatus = (typeof KYB_STATUSES)[number];

export const TIER_FEATURE_KEYS = [
  "discount_pct",
  "nytecoin_multiplier",
  "reservation_priority",
  "concierge_access",
  "event_eligibility",
] as const;
export type TierFeatureKey = (typeof TIER_FEATURE_KEYS)[number];

export const NYTECOIN_ENTRY_TYPES = ["earn", "redeem", "adjust"] as const;
export type NytecoinEntryType = (typeof NYTECOIN_ENTRY_TYPES)[number];

export const VENDOR_OFFER_TYPES = ["pct", "fixed"] as const;
export type VendorOfferType = (typeof VENDOR_OFFER_TYPES)[number];

export const GIFT_STATUSES = [
  "draft",
  "funding",
  "funded",
  "locked",
  "active",
  "redeemed",
  "expired",
  "canceled",
  "refunded",
  "declined",
] as const;
export type GiftStatus = (typeof GIFT_STATUSES)[number];

export const CONTRIBUTION_STATUSES = ["pending", "succeeded", "failed", "refunded"] as const;
export type ContributionStatus = (typeof CONTRIBUTION_STATUSES)[number];

export const LEDGER_ENTRY_TYPES = [
  "contribution",
  "redemption",
  "refund",
  "adjustment",
  "settlement",
] as const;
export type LedgerEntryType = (typeof LEDGER_ENTRY_TYPES)[number];

export const REDEMPTION_STATUSES = ["approved", "declined", "reversed"] as const;
export type RedemptionStatus = (typeof REDEMPTION_STATUSES)[number];

export const BOOKING_STATUSES = [
  "requested",
  "confirmed",
  "completed",
  "canceled",
  "no_show",
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const CONCIERGE_REQUEST_STATUSES = [
  "submitted",
  "in_progress",
  "fulfilled",
  "declined",
  "canceled",
] as const;
export type ConciergeRequestStatus = (typeof CONCIERGE_REQUEST_STATUSES)[number];

export const PAYOUT_STATUSES = ["pending", "in_transit", "paid", "failed", "canceled"] as const;
export type PayoutStatus = (typeof PAYOUT_STATUSES)[number];

export const DISPUTE_STATUSES = ["open", "investigating", "resolved", "rejected"] as const;
export type DisputeStatus = (typeof DISPUTE_STATUSES)[number];

export const VENDOR_LEAD_STATUSES = [
  "new",
  "contacted",
  "qualified",
  "rejected",
  "onboarded",
] as const;
export type VendorLeadStatus = (typeof VENDOR_LEAD_STATUSES)[number];

export const VENDOR_CATEGORIES = [
  "nightlife",
  "restaurant",
  "hotel",
  "beauty",
  "transportation",
  "events",
] as const;
export type VendorCategory = (typeof VENDOR_CATEGORIES)[number];

export const BOOKING_TYPES = ["restaurant", "transport", "beauty", "event"] as const;
export type BookingType = (typeof BOOKING_TYPES)[number];

export const NYTECOIN_CATALOG_CATEGORIES = [
  "drinks",
  "restaurants",
  "hotels",
  "rideshare",
  "tickets",
  "flights",
  "cruises",
] as const;
export type NytecoinCatalogCategory = (typeof NYTECOIN_CATALOG_CATEGORIES)[number];
