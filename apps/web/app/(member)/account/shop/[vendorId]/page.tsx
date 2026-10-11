import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getDemoRole } from "@/lib/auth/roles";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { AddToCartButton } from "./add-to-cart-button";
import { FloatingCartBar } from "./floating-cart-bar";
import { DealCard, type MemberDeal } from "./deal-card";
import {
  DEMO_PUBLIC_VENDORS,
  DEMO_STORE_ITEMS,
  DEMO_CART_ROWS,
  DEMO_DEALS,
} from "@/lib/demo/fixtures";

type StoreItem = {
  id: string;
  name: string;
  description: string | null;
  price: number;
};

type CartItemRow = {
  store_item_id: string;
  quantity: number;
  store_items: { vendor_id: string } | null;
};

function itemPhotoUrl(itemId: string): string {
  // Deterministic per-item photo using the UUID prefix as a seed.
  // No photo_url column on store_items yet; picsum gives consistent
  // results for a given seed across all page loads.
  return `https://picsum.photos/seed/nyte-item-${itemId.slice(0, 12)}/160/160`;
}

export default async function StorePage({
  params: paramsPromise,
}: {
  params: Promise<{ vendorId: string }>;
}) {
  const params = await paramsPromise;
  const isDemo = (await getDemoRole()) === "member";

  if (isDemo) {
    const vendor = DEMO_PUBLIC_VENDORS.find((v) => v.id === params.vendorId);
    if (!vendor) notFound();

    const items = DEMO_STORE_ITEMS.filter(
      (i) => i.vendor_id === params.vendorId && i.active
    ) as StoreItem[];
    const cartItems: CartItemRow[] = DEMO_CART_ROWS.map((row) => ({
      store_item_id: row.store_items.id,
      quantity: row.quantity,
      store_items: { vendor_id: row.store_items.vendor_id },
    }));

    const deals = DEMO_DEALS.filter(
      (d) => d.vendor_id === params.vendorId && d.active && new Date(d.expires_at) > new Date()
    );

    return renderStorePage(vendor, items, deals, cartItems, params.vendorId, true);
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: vendorRows } = await supabase
    .schema("app")
    .rpc("get_public_vendor", { p_vendor_id: params.vendorId });
  const vendor = vendorRows?.[0];
  if (!vendor?.id) notFound();

  // Track recently-viewed — fire and forget, never blocks rendering.
  if (user) {
    supabase
      .from("recently_viewed")
      .upsert(
        { user_id: user.id, vendor_id: params.vendorId, viewed_at: new Date().toISOString() },
        { onConflict: "user_id,vendor_id" }
      )
      .then(() => {}, () => {});
  }

  // RLS (deals_select, 0066) already limits members to live deals from
  // vendors their tier can access; the filters here just avoid relying on it.
  const [{ data: itemRows }, { data: dealRows }, { data: cartRows }] = await Promise.all([
    supabase
      .from("store_items")
      .select("id, name, description, price")
      .eq("vendor_id", params.vendorId)
      .eq("active", true)
      .order("price", { ascending: true }),
    supabase
      .from("deals")
      .select(
        "id, headline, whats_included, original_price, promo_price, expires_at, blackout_dates, min_age, booking_requirements, location_restrictions"
      )
      .eq("vendor_id", params.vendorId)
      .eq("active", true)
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false }),
    user
      ? supabase
          .from("cart_items")
          .select("store_item_id, quantity, store_items(vendor_id)")
          .eq("user_id", user.id)
      : Promise.resolve({ data: [] as CartItemRow[] }),
  ]);

  const items = (itemRows ?? []) as StoreItem[];
  const cartItems = (cartRows ?? []) as unknown as CartItemRow[];

  const deals = (dealRows ?? []) as MemberDeal[];

  return renderStorePage(vendor, items, deals, cartItems, params.vendorId);
}

function renderStorePage(
  vendor: {
    id: string;
    name: string;
    category: string | null;
    photo_urls: string[];
    logo_url?: string | null;
  },
  items: StoreItem[],
  deals: MemberDeal[],
  cartItems: CartItemRow[],
  vendorId: string,
  isDemoMode = false
) {

  // Build a quantity map for items from THIS vendor, and detect conflict.
  const quantityMap = new Map<string, number>();
  let conflictVendorName: string | null = null;
  for (const row of cartItems) {
    if (row.store_items?.vendor_id === vendorId) {
      quantityMap.set(row.store_item_id, row.quantity);
    } else if (row.store_items?.vendor_id) {
      // Cart has items from a different store.
      conflictVendorName = conflictVendorName ?? "another store";
    }
  }

  const cartItemCount = [...quantityMap.values()].reduce((a, b) => a + b, 0);
  const cartTotal = items.reduce(
    (sum, item) => sum + item.price * (quantityMap.get(item.id) ?? 0),
    0
  );

  return (
    <>
      <div className="mx-auto max-w-3xl px-0 pb-32 sm:px-6">
        {/* ── Hero ──────────────────────────────────────────────────────── */}
        <div className="relative">
          <div className="relative aspect-[16/7] overflow-hidden bg-nyte-surface-raised sm:rounded-b-card-lg">
            {vendor.photo_urls?.[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={vendor.photo_urls[0]}
                alt={vendor.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-nyte-surface-raised to-nyte-surface-overlay">
                <span className="font-display text-6xl text-nyte-gold/20">
                  {vendor.name.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
            {/* Bottom gradient for text legibility */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

            {/* Back link */}
            <Link
              href="/account/shop"
              className="absolute left-4 top-4 flex items-center gap-1.5 rounded-chip border border-white/20 bg-black/40 px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur-sm transition-colors duration-snap hover:bg-black/60 hover:text-white"
            >
              &larr; Shop
            </Link>

            {/* Vendor name + category */}
            <div className="absolute inset-x-0 bottom-0 flex items-end gap-4 p-5 sm:p-6">
              {vendor.logo_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={vendor.logo_url}
                  alt=""
                  aria-hidden="true"
                  className="h-14 w-14 flex-shrink-0 object-contain drop-shadow-lg sm:h-16 sm:w-16"
                />
              )}
              <div className="min-w-0">
                <Badge variant="neutral" className="capitalize">
                  {vendor.category}
                </Badge>
                <h1 className="mt-2 font-display text-3xl leading-tight text-nyte-offwhite sm:text-4xl">
                  {vendor.name}
                </h1>
              </div>
            </div>
          </div>
        </div>

        {/* ── Gallery (photo_urls[1..]) ─────────────────────────────────── */}
        {vendor.photo_urls.length > 1 && (
          <div className="flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pt-4 sm:scroll-px-0 sm:px-0">
            {vendor.photo_urls.slice(1).map((url, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={url}
                src={url}
                alt={`${vendor.name} photo ${i + 1}`}
                loading="lazy"
                className="aspect-[3/2] w-[70%] flex-shrink-0 snap-start rounded-card object-cover sm:w-[calc(50%-6px)]"
              />
            ))}
          </div>
        )}

        {/* ── Deals ─────────────────────────────────────────────────────── */}
        {deals.length > 0 && (
          <div className="px-4 pt-8 sm:px-0">
            <div className="mb-4 flex items-center gap-4">
              <h2 className="font-display text-xl text-nyte-offwhite">Deals</h2>
              <div className="h-px flex-1 bg-gradient-to-r from-nyte-gold/30 to-transparent" />
            </div>
            <div className="space-y-4">
              {deals.map((deal) => (
                <DealCard key={deal.id} deal={deal} />
              ))}
            </div>
          </div>
        )}

        {/* ── Menu ──────────────────────────────────────────────────────── */}
        <div className="px-4 pt-8 sm:px-0">
          <div className="mb-4 flex items-center gap-4">
            <h2 className="font-display text-xl text-nyte-offwhite">Menu</h2>
            <div className="h-px flex-1 bg-gradient-to-r from-nyte-gold/30 to-transparent" />
          </div>

          {items.length === 0 ? (
            <Card elevated>
              <p className="text-sm text-nyte-muted">
                This store hasn&apos;t listed any items yet.
              </p>
            </Card>
          ) : (
            <div className="grid gap-px overflow-hidden rounded-card bg-nyte-border/50 lg:grid-cols-2">
              {items.map((item) => (
                <div key={item.id} className="bg-nyte-surface px-5 py-5">
                  <div className="flex items-start gap-4">
                    {/* Text — left */}
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-[15px] leading-snug text-nyte-offwhite">
                        {item.name}
                      </p>
                      {item.description && (
                        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-nyte-muted">
                          {item.description}
                        </p>
                      )}
                      <p className="mt-2.5 text-sm font-medium text-nyte-gold">
                        ${item.price.toFixed(2)}
                      </p>
                    </div>

                    {/* Photo + controls — right */}
                    <div className="flex flex-shrink-0 flex-col items-center gap-2.5">
                      <div className="h-[72px] w-[72px] overflow-hidden rounded-card bg-nyte-surface-raised">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={itemPhotoUrl(item.id)}
                          alt=""
                          aria-hidden="true"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <AddToCartButton
                        itemId={item.id}
                        initialQuantity={quantityMap.get(item.id) ?? 0}
                        conflictVendorName={
                          (quantityMap.get(item.id) ?? 0) > 0 ? null : conflictVendorName
                        }
                        isDemoMode={isDemoMode}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Floating cart bar — appears once items are in cart from this vendor */}
      <FloatingCartBar
        itemCount={cartItemCount}
        total={cartTotal}
        vendorName={vendor.name}
      />
    </>
  );
}
