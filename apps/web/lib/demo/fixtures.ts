// Hand-written fixture data for demo mode (see lib/auth/roles.ts's getDemoRole()).
// Shaped to match packages/shared/src/database.types.ts Row types exactly, so
// every gated page can swap its real Supabase query for one of these without
// any other code changing. Nothing here is fetched or persisted — it's the
// same hardcoded object on every request.

import type { Database, Json } from "@nyte/shared";

type Tier = "silver" | "gold" | "platinum" | "diamond";

// ---- Identities ----------------------------------------------------------
export const DEMO_MEMBER_ID = "demo-member";
export const DEMO_VENDOR_USER_ID = "demo-vendor";
export const DEMO_VENDOR_ID = "demo-venue-aerie";

// ---- Venues (shared across shop/bookings/vendor/admin) -------------------
export const DEMO_VENUES = [
  { id: "demo-venue-aerie", name: "The Aerie Rooftop", category: "nightlife" },
  { id: "demo-venue-marchand", name: "Bistro Marchand", category: "restaurant" },
  { id: "demo-venue-halcyon", name: "Halcyon Hotel", category: "hotel" },
  { id: "demo-venue-glow", name: "Glow Salon & Spa", category: "beauty" },
  { id: "demo-venue-transit", name: "NYTE Black Car", category: "transportation" },
  { id: "demo-venue-loft", name: "The Loft Sessions", category: "events" },
] as const;

export const DEMO_VENUES_BY_ID = DEMO_VENUES.map(({ id, name }) => ({ id, name }));

// ---- Member profile / subscription / entitlements -------------------------
export const DEMO_MEMBER_PROFILE = {
  id: DEMO_MEMBER_ID,
  phone: null,
  email: "demo-member@nyte.dev",
  display_name: "Alex Rivera",
  kyc_status: "verified" as const,
  current_tier: "diamond" as const,
  city: "New York",
  created_at: "2025-11-02T00:00:00.000Z",
  updated_at: "2026-08-01T00:00:00.000Z",
};

export const DEMO_SUBSCRIPTION = {
  id: "demo-sub-1",
  user_id: DEMO_MEMBER_ID,
  tier: "diamond" as const,
  interval: "annual" as const,
  status: "active" as const,
  stripe_customer_id: "cus_demo_fixture",
  stripe_sub_id: "sub_demo_fixture",
  current_period_end: "2027-11-02T00:00:00.000Z",
  started_at: "2025-11-02T00:00:00.000Z",
  canceled_at: null,
  cancel_at_period_end: false,
};

const TIER_ORDER: Tier[] = ["silver", "gold", "platinum", "diamond"];
const ENTITLEMENT_VALUES: Record<Tier, Record<string, Json>> = {
  silver: {
    discount_pct: 5,
    nytecoin_multiplier: 1,
    reservation_priority: false,
    concierge_access: false,
    event_eligibility: ["standard"],
  },
  gold: {
    discount_pct: 10,
    nytecoin_multiplier: 2,
    reservation_priority: true,
    concierge_access: false,
    event_eligibility: ["standard", "gold"],
  },
  platinum: {
    discount_pct: 15,
    nytecoin_multiplier: 3,
    reservation_priority: true,
    concierge_access: true,
    event_eligibility: ["standard", "gold", "platinum"],
  },
  diamond: {
    discount_pct: 20,
    nytecoin_multiplier: 5,
    reservation_priority: true,
    concierge_access: true,
    event_eligibility: ["standard", "gold", "platinum", "diamond"],
  },
};

export const DEMO_TIER_ENTITLEMENTS = TIER_ORDER.flatMap((tier) =>
  Object.entries(ENTITLEMENT_VALUES[tier]).map(([feature_key, value]) => ({
    tier,
    feature_key,
    value,
  }))
);

// ---- NYTECoin ledger -------------------------------------------------------
export const DEMO_NYTECOIN_LEDGER = [
  {
    id: "demo-ledger-8",
    user_id: DEMO_MEMBER_ID,
    type: "earn" as const,
    amount: 240,
    multiplier: 5,
    source_ref: "booking:demo-booking-1",
    balance_after: 3120,
    created_at: "2026-08-20T18:00:00.000Z",
  },
  {
    id: "demo-ledger-7",
    user_id: DEMO_MEMBER_ID,
    type: "redeem" as const,
    amount: -500,
    multiplier: null,
    source_ref: "catalog:demo-catalog-3",
    balance_after: 2880,
    created_at: "2026-08-12T12:00:00.000Z",
  },
  {
    id: "demo-ledger-6",
    user_id: DEMO_MEMBER_ID,
    type: "earn" as const,
    amount: 300,
    multiplier: 5,
    source_ref: "order:demo-order-2",
    balance_after: 3380,
    created_at: "2026-08-05T20:00:00.000Z",
  },
  {
    id: "demo-ledger-5",
    user_id: DEMO_MEMBER_ID,
    type: "earn" as const,
    amount: 150,
    multiplier: 5,
    source_ref: "booking:demo-booking-2",
    balance_after: 3080,
    created_at: "2026-07-28T19:30:00.000Z",
  },
  {
    id: "demo-ledger-4",
    user_id: DEMO_MEMBER_ID,
    type: "redeem" as const,
    amount: -1200,
    multiplier: null,
    source_ref: "catalog:demo-catalog-1",
    balance_after: 2930,
    created_at: "2026-07-15T09:00:00.000Z",
  },
  {
    id: "demo-ledger-3",
    user_id: DEMO_MEMBER_ID,
    type: "earn" as const,
    amount: 400,
    multiplier: 5,
    source_ref: "order:demo-order-1",
    balance_after: 4130,
    created_at: "2026-07-02T21:00:00.000Z",
  },
  {
    id: "demo-ledger-2",
    user_id: DEMO_MEMBER_ID,
    type: "earn" as const,
    amount: 210,
    multiplier: 5,
    source_ref: "booking:demo-booking-3",
    balance_after: 3730,
    created_at: "2026-06-20T18:45:00.000Z",
  },
  {
    id: "demo-ledger-1",
    user_id: DEMO_MEMBER_ID,
    type: "earn" as const,
    amount: 3520,
    multiplier: null,
    source_ref: "welcome_bonus",
    balance_after: 3520,
    created_at: "2026-06-01T00:00:00.000Z",
  },
];

// ---- Gifts ------------------------------------------------------------------
export const DEMO_GIFTS = [
  {
    id: "demo-gift-1",
    organizer_id: DEMO_MEMBER_ID,
    recipient_id: null,
    recipient_contact: "+15550001111",
    recipient_name: "Jordan Blake",
    occasion: "Birthday",
    tier: "gold" as const,
    target_amount: 400,
    balance: 180,
    balance_currency: "usd",
    status: "funding" as const,
    venue_lock: null,
    deadline: "2026-09-20T00:00:00.000Z",
    deadline_behavior: "activate_partial" as const,
    activated_at: null,
    notified_at: null,
    message: "Happy birthday! Have an amazing night.",
    created_at: "2026-08-15T00:00:00.000Z",
    updated_at: "2026-08-20T00:00:00.000Z",
  },
  {
    id: "demo-gift-2",
    organizer_id: DEMO_MEMBER_ID,
    recipient_id: null,
    recipient_contact: "+15550002222",
    recipient_name: "Sam Ito",
    occasion: "Promotion",
    tier: "silver" as const,
    target_amount: 250,
    balance: 250,
    balance_currency: "usd",
    status: "active" as const,
    venue_lock: null,
    deadline: null,
    deadline_behavior: "require_full" as const,
    activated_at: "2026-08-01T00:00:00.000Z",
    notified_at: "2026-08-01T00:00:00.000Z",
    message: "Congrats on the promo!",
    created_at: "2026-07-20T00:00:00.000Z",
    updated_at: "2026-08-01T00:00:00.000Z",
  },
  {
    id: "demo-gift-3",
    organizer_id: "demo-friend-1",
    recipient_id: DEMO_MEMBER_ID,
    recipient_contact: null,
    recipient_name: "Alex Rivera",
    occasion: "Congrats",
    tier: "gold" as const,
    target_amount: 300,
    balance: 300,
    balance_currency: "usd",
    status: "active" as const,
    venue_lock: null,
    deadline: null,
    deadline_behavior: "require_full" as const,
    activated_at: "2026-08-10T00:00:00.000Z",
    notified_at: "2026-08-10T00:00:00.000Z",
    message: "You earned it — enjoy!",
    created_at: "2026-07-25T00:00:00.000Z",
    updated_at: "2026-08-10T00:00:00.000Z",
  },
];

// ---- Bookings -----------------------------------------------------------
export const DEMO_BOOKINGS = [
  {
    id: "demo-booking-1",
    user_id: DEMO_MEMBER_ID,
    vendor_id: "demo-venue-aerie",
    type: "nightlife" as const,
    scheduled_for: "2026-09-12T21:00:00.000Z",
    status: "confirmed" as const,
    partner_ref: null,
    nytecoin_earned: 0,
    final_amount: null,
    created_at: "2026-08-20T00:00:00.000Z",
  },
  {
    id: "demo-booking-2",
    user_id: DEMO_MEMBER_ID,
    vendor_id: "demo-venue-marchand",
    type: "restaurant" as const,
    scheduled_for: "2026-08-01T19:30:00.000Z",
    status: "completed" as const,
    partner_ref: null,
    nytecoin_earned: 150,
    final_amount: 210,
    created_at: "2026-07-28T00:00:00.000Z",
  },
  {
    id: "demo-booking-3",
    user_id: DEMO_MEMBER_ID,
    vendor_id: "demo-venue-glow",
    type: "beauty" as const,
    scheduled_for: "2026-06-25T15:00:00.000Z",
    status: "completed" as const,
    partner_ref: null,
    nytecoin_earned: 60,
    final_amount: 120,
    created_at: "2026-06-20T00:00:00.000Z",
  },
  {
    id: "demo-booking-4",
    user_id: DEMO_MEMBER_ID,
    vendor_id: "demo-venue-transit",
    type: "transportation" as const,
    scheduled_for: "2026-05-10T22:00:00.000Z",
    status: "canceled" as const,
    partner_ref: null,
    nytecoin_earned: 0,
    final_amount: null,
    created_at: "2026-05-08T00:00:00.000Z",
  },
];

// ---- Shop -----------------------------------------------------------------
// Hero (16:9) + gallery, same shape vendors.photo_urls stores them in.
const DEMO_AERIE_PHOTOS = [
  "https://picsum.photos/seed/aerie-hero/1920/1080",
  "https://picsum.photos/seed/aerie-bar/1280/853",
  "https://picsum.photos/seed/aerie-view/1280/853",
];

export const DEMO_PUBLIC_VENDORS = [
  {
    id: "demo-venue-aerie",
    name: "The Aerie Rooftop",
    category: "nightlife",
    hours: null,
    photo_urls: DEMO_AERIE_PHOTOS,
    tier_eligibility: ["gold", "platinum", "diamond"] as Tier[],
    created_at: "2025-09-01T00:00:00.000Z",
  },
  {
    id: "demo-venue-marchand",
    name: "Bistro Marchand",
    category: "restaurant",
    hours: null,
    photo_urls: [] as string[],
    tier_eligibility: ["silver", "gold", "platinum", "diamond"] as Tier[],
    created_at: "2025-09-15T00:00:00.000Z",
  },
  {
    id: "demo-venue-halcyon",
    name: "Halcyon Hotel",
    category: "hotel",
    hours: null,
    photo_urls: [] as string[],
    tier_eligibility: ["platinum", "diamond"] as Tier[],
    created_at: "2025-10-01T00:00:00.000Z",
  },
  {
    id: "demo-venue-glow",
    name: "Glow Salon & Spa",
    category: "beauty",
    hours: null,
    photo_urls: [] as string[],
    tier_eligibility: ["silver", "gold", "platinum", "diamond"] as Tier[],
    created_at: "2025-10-15T00:00:00.000Z",
  },
  {
    id: "demo-venue-transit",
    name: "NYTE Black Car",
    category: "transportation",
    hours: null,
    photo_urls: [] as string[],
    tier_eligibility: ["gold", "platinum", "diamond"] as Tier[],
    created_at: "2025-11-01T00:00:00.000Z",
  },
  {
    id: "demo-venue-loft",
    name: "The Loft Sessions",
    category: "events",
    hours: null,
    photo_urls: [] as string[],
    tier_eligibility: ["diamond"] as Tier[],
    created_at: "2025-11-15T00:00:00.000Z",
  },
];

export const DEMO_LOCKED_VENDORS = [
  {
    id: "demo-venue-locked-1",
    name: "Onyx Members Club",
    category: "nightlife",
    photo_urls: [] as string[],
    min_tier: "diamond",
  },
];

export const DEMO_RECENTLY_VIEWED = [DEMO_PUBLIC_VENDORS[0], DEMO_PUBLIC_VENDORS[2]];

// ---- Rewards / NYTECoin catalog -------------------------------------------
export const DEMO_CATALOG_ITEMS = [
  {
    id: "demo-catalog-1",
    category: "drinks",
    name: "Open Bar Tab — $50",
    description: "Cover the bar tab at a participating venue.",
    cost_coins: 1200,
    active: true,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "demo-catalog-2",
    category: "restaurants",
    name: "$75 Dining Credit",
    description: "Apply toward the check at a member restaurant.",
    cost_coins: 1500,
    active: true,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "demo-catalog-3",
    category: "hotels",
    name: "Room Upgrade",
    description: "One-tier room upgrade at a partner hotel.",
    cost_coins: 500,
    active: true,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "demo-catalog-4",
    category: "rideshare",
    name: "$25 Rideshare Credit",
    description: "Get to and from the night out.",
    cost_coins: 600,
    active: true,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "demo-catalog-5",
    category: "events",
    name: "VIP Event Ticket",
    description: "Redeem toward a show or pop-up.",
    cost_coins: 2000,
    active: true,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "demo-catalog-6",
    category: "flights",
    name: "$100 Flight Credit",
    description: "Put it toward your next trip.",
    cost_coins: 3000,
    active: true,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "demo-catalog-7",
    category: "cruises",
    name: "Cruise Cabin Upgrade",
    description: "Redeemable with our cruise partners.",
    cost_coins: 4000,
    active: true,
    created_at: "2026-01-01T00:00:00.000Z",
  },
];

// ---- Cart -------------------------------------------------------------------
export const DEMO_CART_ROWS = [
  {
    id: "demo-cart-1",
    quantity: 2,
    store_items: { id: "demo-item-2", vendor_id: DEMO_VENDOR_ID, name: "VIP Entry", price: 40 },
  },
  {
    id: "demo-cart-2",
    quantity: 1,
    store_items: {
      id: "demo-item-4",
      vendor_id: DEMO_VENDOR_ID,
      name: "Bottle Service — Standard",
      price: 220,
    },
  },
];
export const DEMO_CART_VENDOR = { id: DEMO_VENDOR_ID, name: "The Aerie Rooftop" };

// ---- Concierge --------------------------------------------------------------
export const DEMO_CONCIERGE_REQUESTS = [
  {
    id: "demo-concierge-1",
    user_id: DEMO_MEMBER_ID,
    tier: "diamond" as const,
    category: "private_dining",
    details: "Table for 8, chef's tasting menu, this Saturday.",
    agent_id: null,
    status: "in_progress" as const,
    created_at: "2026-08-27T00:00:00.000Z",
    updated_at: "2026-08-27T00:00:00.000Z",
  },
];

// ---- Notifications ------------------------------------------------------
export const DEMO_NOTIFICATIONS = [
  {
    id: "demo-notif-1",
    user_id: DEMO_MEMBER_ID,
    type: "order_status",
    title: "Order ready for pickup",
    body: "Your order at The Aerie Rooftop is ready.",
    href: "/account/orders/demo-order-4",
    read_at: null,
    created_at: "2026-08-29T22:05:00.000Z",
  },
  {
    id: "demo-notif-2",
    user_id: DEMO_MEMBER_ID,
    type: "nytecoin",
    title: "You earned 240 NYTECoin",
    body: "From your booking at The Aerie Rooftop.",
    href: "/account/rewards",
    read_at: null,
    created_at: "2026-08-20T18:00:00.000Z",
  },
  {
    id: "demo-notif-3",
    user_id: DEMO_MEMBER_ID,
    type: "gift",
    title: "Sam is close to their gift goal",
    body: "Sam Ito's gift is 100% funded.",
    href: "/account/gifts",
    read_at: "2026-08-02T00:00:00.000Z",
    created_at: "2026-08-01T10:00:00.000Z",
  },
];

// ---- Vendor dashboard ------------------------------------------------------
export const DEMO_VENDOR_ROW = {
  id: DEMO_VENDOR_ID,
  owner_id: DEMO_VENDOR_USER_ID,
  name: "The Aerie Rooftop",
  category: "nightlife",
  tier_eligibility: ["gold", "platinum", "diamond"] as Tier[],
  location: null,
  hours: null,
  kyb_status: "verified" as const,
  payout_method: "bank_transfer",
  stripe_account_id: "acct_demo_fixture",
  currency: "usd",
  photo_urls: DEMO_AERIE_PHOTOS,
  payout_schedule: "weekly" as const,
  suspended_at: null,
  legal_name: "Aerie Hospitality LLC" as string | null,
  website_url: "https://example.com/aerie" as string | null,
  support_phone: "+12125550142" as string | null,
  addresses: ["230 Fifth Ave, Rooftop, New York, NY 10001"],
  bio: "A glass-walled rooftop lounge above Fifth Avenue — craft cocktails, live DJs, and skyline views until 2am." as
    | string
    | null,
  logo_url: null as string | null,
  created_at: "2025-09-01T00:00:00.000Z",
};

export const DEMO_VENDOR_STAFF = [
  {
    id: "demo-staff-1",
    vendor_id: DEMO_VENDOR_ID,
    user_id: "demo-staff-user-1",
    role: "scan_only" as const,
    created_at: "2026-01-10T00:00:00.000Z",
  },
  {
    id: "demo-staff-2",
    vendor_id: DEMO_VENDOR_ID,
    user_id: "demo-staff-user-2",
    role: "scan_only" as const,
    created_at: "2026-03-15T00:00:00.000Z",
  },
];

export const DEMO_PENDING_INVITES = [
  {
    id: "demo-invite-1",
    vendor_id: DEMO_VENDOR_ID,
    phone: "+15559876543",
    role: "scan_only" as const,
    token: "demo-token",
    invited_by: DEMO_VENDOR_USER_ID,
    expires_at: "2026-09-10T00:00:00.000Z",
    accepted_at: null,
    revoked_at: null,
    created_at: "2026-08-25T00:00:00.000Z",
  },
];

export const DEMO_PAYOUTS = [
  {
    id: "demo-payout-1",
    vendor_id: DEMO_VENDOR_ID,
    amount: 1840,
    currency: "usd",
    method: "bank_transfer",
    batch_id: null,
    processor_ref: "po_demo_1",
    status: "paid" as const,
    created_at: "2026-08-01T00:00:00.000Z",
  },
  {
    id: "demo-payout-2",
    vendor_id: DEMO_VENDOR_ID,
    amount: 2120,
    currency: "usd",
    method: "bank_transfer",
    batch_id: null,
    processor_ref: "po_demo_2",
    status: "paid" as const,
    created_at: "2026-07-01T00:00:00.000Z",
  },
  {
    id: "demo-payout-3",
    vendor_id: DEMO_VENDOR_ID,
    amount: 960,
    currency: "usd",
    method: "bank_transfer",
    batch_id: null,
    processor_ref: null,
    status: "pending" as const,
    created_at: "2026-08-28T00:00:00.000Z",
  },
];

export const DEMO_VENDOR_OFFERS = [
  {
    id: "demo-offer-1",
    vendor_id: DEMO_VENDOR_ID,
    type: "pct" as const,
    value: 15,
    tier_target: "diamond" as const,
    active_window: null,
    created_at: "2026-06-01T00:00:00.000Z",
  },
  {
    id: "demo-offer-2",
    vendor_id: DEMO_VENDOR_ID,
    type: "fixed" as const,
    value: 25,
    tier_target: null,
    active_window: null,
    created_at: "2026-07-01T00:00:00.000Z",
  },
];

export const DEMO_DEALS: Database["public"]["Tables"]["deals"]["Row"][] = [
  {
    id: "demo-deal-1",
    vendor_id: DEMO_VENDOR_ID,
    headline: "Skyline Sunset Hour: 2 signature cocktails + small plate",
    whats_included: ["Two signature cocktails", "Chef's small plate to share", "Reserved rail seating"],
    original_price: 78,
    promo_price: 45,
    inventory_cap: 200,
    max_per_user: 2,
    expires_at: "2027-03-31T23:59:59.000Z",
    blackout_dates: ["2026-12-31"],
    min_age: 21,
    booking_requirements: "Reserve 24 hours ahead. Valid Sun–Thu, 5–8pm.",
    location_restrictions: null,
    active: true,
    created_at: "2026-09-15T00:00:00.000Z",
  },
  {
    id: "demo-deal-2",
    vendor_id: DEMO_VENDOR_ID,
    headline: "Rooftop booth for 4 with bottle of champagne",
    whats_included: ["Reserved booth for up to 4 guests", "Bottle of house champagne"],
    original_price: 400,
    promo_price: 299,
    inventory_cap: null,
    max_per_user: 1,
    expires_at: "2027-06-30T23:59:59.000Z",
    blackout_dates: [],
    min_age: 21,
    booking_requirements: null,
    location_restrictions: null,
    active: false,
    created_at: "2026-09-20T00:00:00.000Z",
  },
];

// Member-side claims, shaped like app.list_my_deal_claims() rows.
export const DEMO_DEAL_CLAIMS: Database["app"]["Functions"]["list_my_deal_claims"]["Returns"] = [
  {
    id: "demo-claim-1",
    code: "deal_0123456789abcdef0123456789abcdef",
    status: "claimed",
    claimed_at: "2026-10-05T19:00:00.000Z",
    redeemed_at: null,
    headline: DEMO_DEALS[0].headline,
    promo_price: DEMO_DEALS[0].promo_price,
    original_price: DEMO_DEALS[0].original_price,
    expires_at: DEMO_DEALS[0].expires_at,
    blackout_dates: DEMO_DEALS[0].blackout_dates,
    vendor_name: "The Aerie Rooftop",
  },
  {
    id: "demo-claim-2",
    code: "deal_fedcba9876543210fedcba9876543210",
    status: "redeemed",
    claimed_at: "2026-09-20T19:00:00.000Z",
    redeemed_at: "2026-09-26T21:30:00.000Z",
    headline: DEMO_DEALS[0].headline,
    promo_price: DEMO_DEALS[0].promo_price,
    original_price: DEMO_DEALS[0].original_price,
    expires_at: DEMO_DEALS[0].expires_at,
    blackout_dates: DEMO_DEALS[0].blackout_dates,
    vendor_name: "The Aerie Rooftop",
  },
];

// Vendor-side claim tallies per deal (deal_id, status rows).
export const DEMO_DEAL_CLAIM_ROWS = [
  ...Array.from({ length: 38 }, () => ({ deal_id: "demo-deal-1", status: "claimed" as const })),
  ...Array.from({ length: 21 }, () => ({ deal_id: "demo-deal-1", status: "redeemed" as const })),
  ...Array.from({ length: 4 }, () => ({ deal_id: "demo-deal-2", status: "redeemed" as const })),
];

export const DEMO_STORE_ITEMS = [
  {
    id: "demo-item-1",
    vendor_id: DEMO_VENDOR_ID,
    name: "Reserved Booth (4 guests)",
    description: "Rooftop booth with bottle service minimum.",
    price: 250,
    active: true,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "demo-item-2",
    vendor_id: DEMO_VENDOR_ID,
    name: "VIP Entry",
    description: "Skip the line, no cover.",
    price: 40,
    active: true,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "demo-item-3",
    vendor_id: DEMO_VENDOR_ID,
    name: "Bottle Service — Premium",
    description: "One premium bottle with mixers.",
    price: 380,
    active: true,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "demo-item-4",
    vendor_id: DEMO_VENDOR_ID,
    name: "Bottle Service — Standard",
    description: "One standard bottle with mixers.",
    price: 220,
    active: true,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "demo-item-5",
    vendor_id: DEMO_VENDOR_ID,
    name: "Rooftop Cabana",
    description: "Private cabana for up to 6.",
    price: 500,
    active: false,
    created_at: "2026-02-01T00:00:00.000Z",
  },
];

// Shared between the member's "my orders" view (filtered by buyer_id) and the
// vendor dashboard's incoming-orders panel (filtered by vendor_id).
export const DEMO_ORDERS = [
  {
    id: "demo-order-1",
    vendor_id: DEMO_VENDOR_ID,
    buyer_id: DEMO_MEMBER_ID,
    is_gift: false,
    recipient_name: null,
    recipient_contact: null,
    total_amount: 260,
    currency: "usd",
    status: "fulfilled" as const,
    processor_ref: null,
    nytecoin_earned: 400,
    payout_id: "demo-payout-1",
    settled_at: "2026-07-05T00:00:00.000Z",
    created_at: "2026-07-02T20:00:00.000Z",
    paid_at: "2026-07-02T20:01:00.000Z",
    fulfilled_at: "2026-07-02T23:00:00.000Z",
  },
  {
    id: "demo-order-2",
    vendor_id: DEMO_VENDOR_ID,
    buyer_id: DEMO_MEMBER_ID,
    is_gift: false,
    recipient_name: null,
    recipient_contact: null,
    total_amount: 300,
    currency: "usd",
    status: "paid" as const,
    processor_ref: null,
    nytecoin_earned: 300,
    payout_id: null,
    settled_at: null,
    created_at: "2026-08-05T19:00:00.000Z",
    paid_at: "2026-08-05T19:01:00.000Z",
    fulfilled_at: null,
  },
  {
    id: "demo-order-3",
    vendor_id: DEMO_VENDOR_ID,
    buyer_id: "demo-guest-1",
    is_gift: false,
    recipient_name: null,
    recipient_contact: null,
    total_amount: 180,
    currency: "usd",
    status: "preparing" as const,
    processor_ref: null,
    nytecoin_earned: 0,
    payout_id: null,
    settled_at: null,
    created_at: "2026-08-27T21:00:00.000Z",
    paid_at: "2026-08-27T21:01:00.000Z",
    fulfilled_at: null,
  },
  {
    id: "demo-order-4",
    vendor_id: DEMO_VENDOR_ID,
    buyer_id: "demo-guest-2",
    is_gift: false,
    recipient_name: null,
    recipient_contact: null,
    total_amount: 420,
    currency: "usd",
    status: "ready" as const,
    processor_ref: null,
    nytecoin_earned: 0,
    payout_id: null,
    settled_at: null,
    created_at: "2026-08-29T22:00:00.000Z",
    paid_at: "2026-08-29T22:01:00.000Z",
    fulfilled_at: null,
  },
  {
    id: "demo-order-5",
    vendor_id: DEMO_VENDOR_ID,
    buyer_id: "demo-guest-3",
    is_gift: false,
    recipient_name: null,
    recipient_contact: null,
    total_amount: 95,
    currency: "usd",
    status: "paid" as const,
    processor_ref: null,
    nytecoin_earned: 0,
    payout_id: null,
    settled_at: null,
    created_at: "2026-08-30T18:00:00.000Z",
    paid_at: "2026-08-30T18:01:00.000Z",
    fulfilled_at: null,
  },
];

export const DEMO_ORDER_ITEMS = [
  { id: "demo-order-item-1", order_id: "demo-order-1", store_item_id: "demo-item-2", name: "VIP Entry", unit_price: 40, quantity: 2 },
  { id: "demo-order-item-2", order_id: "demo-order-1", store_item_id: "demo-item-4", name: "Bottle Service — Standard", unit_price: 220, quantity: 1 },
  { id: "demo-order-item-3", order_id: "demo-order-2", store_item_id: "demo-item-1", name: "Reserved Booth (4 guests)", unit_price: 250, quantity: 1 },
  { id: "demo-order-item-4", order_id: "demo-order-2", store_item_id: "demo-item-2", name: "VIP Entry", unit_price: 40, quantity: 1 },
];

export function demoOrderById(orderId: string) {
  return DEMO_ORDERS.find((o) => o.id === orderId) ?? null;
}

export function demoOrderItemsFor(orderId: string) {
  return DEMO_ORDER_ITEMS.filter((item) => item.order_id === orderId);
}

export const DEMO_VENDOR_ANALYTICS = {
  total_redemptions: 128,
  total_drawdown: 4280,
  last_30_days: Array.from({ length: 30 }, (_, i) => ({
    date: new Date(Date.now() - (29 - i) * 86_400_000).toISOString().slice(0, 10),
    count: Math.max(0, Math.round(6 + 4 * Math.sin(i / 3))),
    amount: Math.max(0, Math.round(180 + 120 * Math.sin(i / 3))),
  })),
  unique_visitors: 342,
  repeat_visitors: 87,
};

// ---- Admin ------------------------------------------------------------------
export const DEMO_PENDING_VENDORS = [
  {
    id: "demo-pending-1",
    owner_id: "demo-owner-1",
    name: "Nocturne Lounge",
    category: "nightlife",
    tier_eligibility: ["gold", "platinum", "diamond"] as Tier[],
    location: null,
    hours: null,
    kyb_status: "pending" as const,
    payout_method: null,
    stripe_account_id: null,
    currency: "usd",
    photo_urls: [] as string[],
    payout_schedule: "manual" as const,
    suspended_at: null,
    legal_name: null as string | null,
    website_url: null as string | null,
    support_phone: null as string | null,
    addresses: [] as string[],
    bio: null as string | null,
    logo_url: null as string | null,
    created_at: "2026-08-25T00:00:00.000Z",
  },
  {
    id: "demo-pending-2",
    owner_id: "demo-owner-2",
    name: "Saffron Table",
    category: "restaurant",
    tier_eligibility: ["silver", "gold", "platinum", "diamond"] as Tier[],
    location: null,
    hours: null,
    kyb_status: "pending" as const,
    payout_method: null,
    stripe_account_id: null,
    currency: "usd",
    photo_urls: [] as string[],
    payout_schedule: "manual" as const,
    suspended_at: null,
    legal_name: null as string | null,
    website_url: null as string | null,
    support_phone: null as string | null,
    addresses: [] as string[],
    bio: null as string | null,
    logo_url: null as string | null,
    created_at: "2026-08-27T00:00:00.000Z",
  },
  {
    id: "demo-pending-3",
    owner_id: "demo-owner-3",
    name: "Marble & Oak Spa",
    category: "beauty",
    tier_eligibility: ["gold", "platinum", "diamond"] as Tier[],
    location: null,
    hours: null,
    kyb_status: "pending" as const,
    payout_method: null,
    stripe_account_id: null,
    currency: "usd",
    photo_urls: [] as string[],
    payout_schedule: "manual" as const,
    suspended_at: null,
    legal_name: null as string | null,
    website_url: null as string | null,
    support_phone: null as string | null,
    addresses: [] as string[],
    bio: null as string | null,
    logo_url: null as string | null,
    created_at: "2026-08-29T00:00:00.000Z",
  },
];

export const DEMO_ACTIVE_VENDORS = [
  DEMO_VENDOR_ROW,
  {
    id: "demo-active-1",
    owner_id: "demo-owner-4",
    name: "Bistro Marchand",
    category: "restaurant",
    tier_eligibility: ["silver", "gold", "platinum", "diamond"] as Tier[],
    location: null,
    hours: null,
    kyb_status: "verified" as const,
    payout_method: "bank_transfer",
    stripe_account_id: "acct_demo_2",
    currency: "usd",
    photo_urls: [] as string[],
    payout_schedule: "weekly" as const,
    suspended_at: null,
    legal_name: null as string | null,
    website_url: null as string | null,
    support_phone: null as string | null,
    addresses: [] as string[],
    bio: null as string | null,
    logo_url: null as string | null,
    created_at: "2025-10-01T00:00:00.000Z",
  },
  {
    id: "demo-active-2",
    owner_id: "demo-owner-5",
    name: "Halcyon Hotel",
    category: "hotel",
    tier_eligibility: ["platinum", "diamond"] as Tier[],
    location: null,
    hours: null,
    kyb_status: "verified" as const,
    payout_method: "bank_transfer",
    stripe_account_id: "acct_demo_3",
    currency: "usd",
    photo_urls: [] as string[],
    payout_schedule: "weekly" as const,
    suspended_at: null,
    legal_name: null as string | null,
    website_url: null as string | null,
    support_phone: null as string | null,
    addresses: [] as string[],
    bio: null as string | null,
    logo_url: null as string | null,
    created_at: "2025-11-01T00:00:00.000Z",
  },
  {
    id: "demo-active-3",
    owner_id: "demo-owner-6",
    name: "Glow Salon & Spa",
    category: "beauty",
    tier_eligibility: ["silver", "gold", "platinum", "diamond"] as Tier[],
    location: null,
    hours: null,
    kyb_status: "verified" as const,
    payout_method: "bank_transfer",
    stripe_account_id: "acct_demo_4",
    currency: "usd",
    photo_urls: [] as string[],
    payout_schedule: "daily" as const,
    suspended_at: null,
    legal_name: null as string | null,
    website_url: null as string | null,
    support_phone: null as string | null,
    addresses: [] as string[],
    bio: null as string | null,
    logo_url: null as string | null,
    created_at: "2025-12-01T00:00:00.000Z",
  },
];

export const DEMO_DISPUTES = [
  {
    id: "demo-dispute-1",
    redemption_id: null,
    raised_by: "demo-guest-2",
    reason: "Charged twice for the same reservation.",
    status: "open" as const,
    resolution_note: null,
    created_at: "2026-08-28T00:00:00.000Z",
    resolved_at: null,
  },
  {
    id: "demo-dispute-2",
    redemption_id: null,
    raised_by: "demo-guest-4",
    reason: "Venue closed early, service not rendered.",
    status: "investigating" as const,
    resolution_note: null,
    created_at: "2026-08-26T00:00:00.000Z",
    resolved_at: null,
  },
  {
    id: "demo-dispute-3",
    redemption_id: null,
    raised_by: "demo-guest-5",
    reason: "Wrong bottle delivered.",
    status: "resolved" as const,
    resolution_note: "Refunded the price difference.",
    created_at: "2026-08-10T00:00:00.000Z",
    resolved_at: "2026-08-11T00:00:00.000Z",
  },
];

export const DEMO_VENDOR_LEADS = [
  {
    id: "demo-lead-1",
    business_name: "Nocturne Lounge",
    contact_name: "Priya Shah",
    contact_email: "priya@nocturne.example",
    contact_phone: "+15551112222",
    category: "nightlife",
    city: "New York",
    notes: "150-capacity venue, interested in Diamond-tier exclusivity.",
    status: "new" as const,
    created_at: "2026-08-28T00:00:00.000Z",
  },
  {
    id: "demo-lead-2",
    business_name: "Saffron Table",
    contact_name: "Marcus Cole",
    contact_email: "marcus@saffron.example",
    contact_phone: null,
    category: "restaurant",
    city: "Brooklyn",
    notes: null,
    status: "contacted" as const,
    created_at: "2026-08-20T00:00:00.000Z",
  },
];

export const DEMO_GIFT_WAITLIST = [
  {
    id: "demo-waitlist-1",
    email: "jamie@example.com",
    phone: null,
    referrer: null,
    created_at: "2026-07-01T00:00:00.000Z",
  },
];

export const DEMO_REFUND_GIFT = DEMO_GIFTS[0];
export const DEMO_REFUND_CONTRIBUTIONS = [
  {
    id: "demo-contrib-1",
    gift_id: "demo-gift-1",
    contributor_id: "demo-friend-2",
    fiat_amount: 100,
    source_currency: "usd",
    source_method: "card",
    processor_ref: "pi_demo_1",
    note: null,
    status: "succeeded" as const,
    created_at: "2026-08-16T00:00:00.000Z",
  },
  {
    id: "demo-contrib-2",
    gift_id: "demo-gift-1",
    contributor_id: "demo-friend-3",
    fiat_amount: 80,
    source_currency: "usd",
    source_method: "card",
    processor_ref: "pi_demo_2",
    note: "Happy birthday!",
    status: "succeeded" as const,
    created_at: "2026-08-18T00:00:00.000Z",
  },
];

export const DEMO_REGIONS = [
  { id: "demo-region-1", name: "New York", slug: "new-york", active: true, created_at: "2025-06-01T00:00:00.000Z" },
  { id: "demo-region-2", name: "Los Angeles", slug: "los-angeles", active: false, created_at: "2026-08-01T00:00:00.000Z" },
];

export const DEMO_ADMIN_SUBSCRIPTIONS = [
  DEMO_SUBSCRIPTION,
  {
    id: "demo-sub-2",
    user_id: "demo-other-user-1",
    tier: "gold" as const,
    interval: "monthly" as const,
    status: "active" as const,
    stripe_customer_id: "cus_demo_2",
    stripe_sub_id: "sub_demo_2",
    current_period_end: "2026-09-15T00:00:00.000Z",
    started_at: "2026-03-15T00:00:00.000Z",
    canceled_at: null,
    cancel_at_period_end: false,
  },
  {
    id: "demo-sub-3",
    user_id: "demo-other-user-2",
    tier: "platinum" as const,
    interval: "monthly" as const,
    status: "past_due" as const,
    stripe_customer_id: "cus_demo_3",
    stripe_sub_id: "sub_demo_3",
    current_period_end: "2026-08-20T00:00:00.000Z",
    started_at: "2026-01-05T00:00:00.000Z",
    canceled_at: null,
    cancel_at_period_end: false,
  },
];

// ---- Public (unauthenticated) views ----------------------------------------
// These mirror the shapes returned by the app.get_public_* RPCs rather than a
// table Row, since that's what the public /g/[id], /o/[id] and staff-invite
// pages consume. Reachable in demo mode by clicking a gift or order link out
// of the member dashboard, so they need fixtures too or those links 404.

export function demoPublicGift(giftId: string) {
  const gift = DEMO_GIFTS.find((g) => g.id === giftId);
  if (!gift) return null;
  const venueLock: string | null = gift.venue_lock;
  return {
    id: gift.id,
    tier: gift.tier,
    recipient_name: gift.recipient_name,
    occasion: gift.occasion,
    venue_name: venueLock
      ? (DEMO_VENUES.find((v) => v.id === venueLock)?.name ?? null)
      : null,
    message: gift.message,
    balance: gift.balance,
    balance_currency: gift.balance_currency,
    target_amount: gift.target_amount,
    status: gift.status,
    deadline: gift.deadline,
    is_claimed: gift.recipient_id !== null,
  };
}

export function demoPublicOrder(orderId: string) {
  const order = DEMO_ORDERS.find((o) => o.id === orderId);
  if (!order) return null;
  return {
    id: order.id,
    recipient_name: order.recipient_name,
    vendor_name: DEMO_VENUES.find((v) => v.id === order.vendor_id)?.name ?? "The Aerie Rooftop",
    status: order.status,
    items: DEMO_ORDER_ITEMS.filter((i) => i.order_id === order.id).map((i) => ({
      name: i.name,
      quantity: i.quantity,
    })),
  };
}

export function demoPublicStaffInvite(token: string) {
  const invite = DEMO_PENDING_INVITES.find((i) => i.token === token);
  if (!invite) return null;
  return {
    vendor_name: DEMO_VENUES.find((v) => v.id === invite.vendor_id)?.name ?? "The Aerie Rooftop",
    phone_last4: invite.phone.slice(-4),
    role: invite.role,
    is_valid: invite.accepted_at === null && invite.revoked_at === null,
  };
}
