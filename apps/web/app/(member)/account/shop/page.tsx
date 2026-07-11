import { VENDOR_CATEGORIES } from "@nyte/shared";
import { createClient } from "@/lib/supabase/server";
import { ShopView } from "./shop-view";
import type { PublicVendor } from "./types";

type LockedVendor = {
  id: string;
  name: string;
  category: string | null;
  photo_urls: string[];
  min_tier: string;
};

export default async function ShopPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: profile }, { data: lockedRaw }, ...categoryResults] = await Promise.all([
    supabase
      .from("users")
      .select("city, current_tier, display_name, email")
      .eq("id", user!.id)
      .single(),
    supabase.schema("app").rpc("list_locked_vendors"),
    ...VENDOR_CATEGORIES.map((cat) =>
      supabase.schema("app").rpc("list_public_vendors", { p_category: cat })
    ),
  ]);

  const lockedVendors: LockedVendor[] = (lockedRaw as LockedVendor[] | null) ?? [];

  const allVendors: PublicVendor[] = VENDOR_CATEGORIES.flatMap(
    (_, i) => (categoryResults[i].data as PublicVendor[]) ?? []
  );

  const vendorMap = new Map(allVendors.map((v) => [v.id, v]));
  let recentlyViewed: PublicVendor[] = [];
  if (user) {
    const { data: recentRows } = await supabase
      .from("recently_viewed")
      .select("vendor_id")
      .eq("user_id", user.id)
      .order("viewed_at", { ascending: false })
      .limit(10);

    recentlyViewed = (recentRows ?? [])
      .map((r) => vendorMap.get(r.vendor_id))
      .filter((v): v is PublicVendor => v !== undefined);
  }

  return (
    <ShopView
      allVendors={allVendors}
      lockedVendors={lockedVendors}
      recentlyViewed={recentlyViewed}
      currentTier={profile?.current_tier ?? null}
      city={profile?.city ?? "NYTE"}
      displayName={profile?.display_name ?? null}
      email={profile?.email ?? null}
    />
  );
}
