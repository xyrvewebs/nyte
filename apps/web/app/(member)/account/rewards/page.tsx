import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { NytecoinCatalog } from "./nytecoin-catalog";

export default async function RewardsPage() {
  const user = await getSessionUser();
  const supabase = await createClient();

  const [{ data: items }, { data: nytecoinEntries }] = await Promise.all([
    supabase
      .from("nytecoin_catalog_items")
      .select("*")
      .order("category", { ascending: true })
      .order("cost_coins", { ascending: true }),
    supabase
      .from("nytecoin_ledger")
      .select("balance_after")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false })
      .limit(1),
  ]);

  const balance = nytecoinEntries?.[0]?.balance_after ?? 0;

  return (
    <Container className="py-16">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl text-nyte-offwhite">Redeem NYTECoin</h1>
        <p className="font-display text-xl text-nyte-gold">{balance.toLocaleString()} coins</p>
      </div>

      <div className="mt-8">
        <NytecoinCatalog items={items ?? []} balance={balance} />
      </div>
    </Container>
  );
}
