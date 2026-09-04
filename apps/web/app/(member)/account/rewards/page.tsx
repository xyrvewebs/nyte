import { createClient } from "@/lib/supabase/server";
import { getSessionUser, getDemoRole } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { NytecoinCatalog } from "./nytecoin-catalog";
import { DEMO_MEMBER_PROFILE, DEMO_CATALOG_ITEMS, DEMO_NYTECOIN_LEDGER } from "@/lib/demo/fixtures";

const MULTIPLIERS: Record<string, number> = {
  silver: 1,
  gold: 2,
  platinum: 3,
  diamond: 5,
};

const TIER_LABEL: Record<string, string> = {
  silver: "Silver",
  gold: "Gold",
  platinum: "Platinum",
  diamond: "Diamond",
};

const LEDGER_TYPE_LABEL: Record<string, string> = {
  earn: "Earned",
  redeem: "Redeemed",
  adjust: "Adjustment",
};

export default async function RewardsPage() {
  const isDemo = (await getDemoRole()) === "member";
  const user = await getSessionUser();
  const supabase = await createClient();

  const [{ data: profile }, { data: catalogItems }, { data: ledgerEntries }] = isDemo
    ? [{ data: DEMO_MEMBER_PROFILE }, { data: DEMO_CATALOG_ITEMS }, { data: DEMO_NYTECOIN_LEDGER }]
    : await Promise.all([
        supabase
          .from("users")
          .select("current_tier, display_name")
          .eq("id", user!.id)
          .single(),
        supabase
          .from("nytecoin_catalog_items")
          .select("*")
          .eq("active", true)
          .order("category", { ascending: true })
          .order("cost_coins", { ascending: true }),
        supabase
          .from("nytecoin_ledger")
          .select("id, type, amount, source_ref, balance_after, created_at")
          .eq("user_id", user!.id)
          .order("created_at", { ascending: false })
          .limit(20),
      ]);

  const balance = ledgerEntries?.[0]?.balance_after ?? 0;
  const tier = profile?.current_tier ?? null;
  const multiplier = tier ? (MULTIPLIERS[tier] ?? 1) : 1;

  return (
    <Container className="py-16">
      {/* Balance hero card */}
      <Card elevated className="relative overflow-hidden">
        {/* Gold radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-nyte-gold/10 blur-3xl"
        />

        <div className="relative flex items-start justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-nyte-muted">NYTECoin balance</p>
            <p className="mt-2 font-display text-5xl text-nyte-gold">
              {balance.toLocaleString()}
            </p>
            <p className="mt-1 text-sm text-nyte-muted">coins</p>
          </div>

          {/* Coin icon */}
          <div className="flex-shrink-0 rounded-full border border-nyte-gold/30 bg-nyte-gold/10 p-4">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-8 w-8 text-nyte-gold" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v2m0 6v2M9.5 9.5C9.5 8.5 10.5 8 12 8s2.5.7 2.5 1.5S13.5 11 12 11s-2.5.7-2.5 1.5S10.5 16 12 16s2.5-.5 2.5-1.5" />
            </svg>
          </div>
        </div>

        {tier && (
          <div className="relative mt-6 flex items-center gap-3 border-t border-nyte-border/60 pt-5">
            <span className="rounded-full border border-nyte-gold/30 bg-nyte-gold/10 px-3 py-1 text-xs font-medium capitalize text-nyte-gold">
              {TIER_LABEL[tier]}
            </span>
            <p className="text-sm text-nyte-muted">
              {multiplier}× earn rate · you earn {multiplier} coin{multiplier !== 1 ? "s" : ""} per $1 spent
            </p>
          </div>
        )}
      </Card>

      {/* Catalog */}
      <div className="mt-10">
        <h2 className="font-display text-xl text-nyte-offwhite">Redeem rewards</h2>
        <div className="mt-6">
          <NytecoinCatalog items={catalogItems ?? []} balance={balance} />
        </div>
      </div>

      {/* Earn history */}
      {ledgerEntries && ledgerEntries.length > 0 && (
        <div className="mt-12">
          <h2 className="font-display text-xl text-nyte-offwhite">History</h2>
          <div className="mt-6 space-y-2">
            {ledgerEntries.map((entry) => {
              const isEarn = entry.type === "earn";
              const isRedeem = entry.type === "redeem";
              const date = new Date(entry.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              });
              return (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-4 rounded-card border border-nyte-border bg-nyte-surface px-5 py-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-nyte-offwhite">
                      {LEDGER_TYPE_LABEL[entry.type] ?? entry.type}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-nyte-muted">
                      {entry.source_ref}
                    </p>
                  </div>
                  <div className="flex flex-shrink-0 flex-col items-end gap-0.5">
                    <span
                      className={
                        isEarn
                          ? "font-display text-base text-nyte-gold"
                          : isRedeem
                            ? "font-display text-base text-nyte-muted"
                            : "font-display text-base text-nyte-offwhite"
                      }
                    >
                      {isEarn ? "+" : isRedeem ? "−" : ""}
                      {Math.abs(entry.amount).toLocaleString()} NC
                    </span>
                    <span className="text-xs text-nyte-muted">{date}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Container>
  );
}
