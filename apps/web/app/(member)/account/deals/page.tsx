import Link from "next/link";
import type { Database } from "@nyte/shared";
import { createClient } from "@/lib/supabase/server";
import { getDemoRole } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DEMO_DEAL_CLAIMS } from "@/lib/demo/fixtures";
import { DealClaimQr } from "./deal-claim-qr";

type ClaimRow = Database["app"]["Functions"]["list_my_deal_claims"]["Returns"][number];

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export default async function MyDealsPage() {
  const isDemo = (await getDemoRole()) === "member";

  let claims: ClaimRow[];
  if (isDemo) {
    claims = DEMO_DEAL_CLAIMS;
  } else {
    const supabase = await createClient();
    const { data } = await supabase.schema("app").rpc("list_my_deal_claims");
    claims = data ?? [];
  }

  const now = new Date();
  const isLive = (c: ClaimRow) => c.status === "claimed" && new Date(c.expires_at) > now;
  const live = claims.filter(isLive);
  const past = claims.filter((c) => !isLive(c));

  return (
    <Container size="narrow" className="py-12">
      <h1 className="font-display text-2xl text-nyte-offwhite">My deals</h1>
      <p className="mt-2 text-sm text-nyte-muted">
        Show the QR code to staff at the venue. You pay the venue directly.
      </p>

      {claims.length === 0 && (
        <Card elevated className="mt-8">
          <p className="text-sm text-nyte-muted">
            You haven&apos;t claimed any deals yet.{" "}
            <Link href="/account/shop" className="text-nyte-gold hover:underline">
              Browse venues
            </Link>
          </p>
        </Card>
      )}

      <div className="mt-8 space-y-6">
        {live.map((c) => (
          <Card key={c.id} className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-start sm:text-left">
            <DealClaimQr code={c.code} />
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-wide text-nyte-muted">{c.vendor_name}</p>
              <h2 className="mt-1 font-display text-lg leading-snug text-nyte-offwhite">{c.headline}</h2>
              <p className="mt-2 text-sm">
                <span className="text-nyte-gold">${c.promo_price.toFixed(2)}</span>{" "}
                <span className="text-xs text-nyte-muted line-through">${c.original_price.toFixed(2)}</span>
              </p>
              <p className="mt-2 text-xs text-nyte-muted">Use by {formatDate(c.expires_at)}</p>
              {c.blackout_dates.length > 0 && (
                <p className="mt-1 text-xs text-nyte-muted">
                  Not valid on{" "}
                  {c.blackout_dates
                    .map((d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }))
                    .join(", ")}
                </p>
              )}
            </div>
          </Card>
        ))}
      </div>

      {past.length > 0 && (
        <>
          <h2 className="mt-12 font-display text-lg text-nyte-offwhite">Past</h2>
          <ul className="mt-4 divide-y divide-nyte-border">
            {past.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate text-nyte-offwhite">{c.headline}</p>
                  <p className="text-xs text-nyte-muted">{c.vendor_name}</p>
                </div>
                <Badge variant="neutral" className="flex-shrink-0 whitespace-nowrap">
                  {c.status === "redeemed" && c.redeemed_at ? `Used ${formatDate(c.redeemed_at)}` : "Expired"}
                </Badge>
              </li>
            ))}
          </ul>
        </>
      )}
    </Container>
  );
}
