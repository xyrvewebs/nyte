import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { CartView } from "./cart-view";
import { CartCanceledBanner } from "./cart-canceled-banner";

export default async function CartPage({
  searchParams,
}: {
  searchParams: { checkout?: string };
}) {
  const user = await getSessionUser();
  const supabase = await createClient();

  const { data: cartRows } = await supabase
    .from("cart_items")
    .select("id, quantity, store_items(id, vendor_id, name, price)")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: true });

  type CartRow = {
    id: string;
    quantity: number;
    store_items: { id: string; vendor_id: string; name: string; price: number } | null;
  };
  const rows = (cartRows ?? []) as unknown as CartRow[];
  const vendorId = rows[0]?.store_items?.vendor_id ?? null;

  const { data: vendorRows } = vendorId
    ? await supabase.schema("app").rpc("get_public_vendor", { p_vendor_id: vendorId })
    : { data: null };
  const vendor = vendorRows?.[0] ?? null;

  return (
    <Container size="narrow" className="py-16">
      {/* Header */}
      <div className="flex items-center gap-4">
        {vendor ? (
          <Link
            href={`/account/shop/${vendor.id}`}
            className="flex items-center gap-1.5 text-xs text-nyte-muted transition-colors duration-snap hover:text-nyte-gold"
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
              <path d="M10 12L6 8l4-4" />
            </svg>
            {vendor.name}
          </Link>
        ) : (
          <Link
            href="/account/shop"
            className="flex items-center gap-1.5 text-xs text-nyte-muted transition-colors duration-snap hover:text-nyte-gold"
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
              <path d="M10 12L6 8l4-4" />
            </svg>
            Shop
          </Link>
        )}
      </div>

      <h1 className="mt-4 font-display text-3xl text-nyte-offwhite">Your cart</h1>
      {vendor && (
        <p className="mt-1 text-sm text-nyte-muted">From {vendor.name}</p>
      )}

      {searchParams.checkout === "canceled" && <CartCanceledBanner />}

      <div className="mt-10">
        <CartView rows={rows} vendor={vendor} />
      </div>
    </Container>
  );
}
