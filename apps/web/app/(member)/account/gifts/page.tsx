import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser, getDemoRole } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Database } from "@nyte/shared";
import { CopyLinkButton } from "./copy-link-button";
import { DEMO_GIFTS } from "@/lib/demo/fixtures";

type Gift = Database["public"]["Tables"]["gifts"]["Row"];

const STATUS_LABEL: Record<Gift["status"], string> = {
  draft: "Draft",
  funding: "Funding",
  funded: "Funded",
  locked: "Locked",
  redeemed: "Redeemed",
  expired: "Expired",
  canceled: "Canceled",
  refunded: "Refunded",
  active: "Active",
  declined: "Declined",
};

const STATUS_COLOR: Record<Gift["status"], string> = {
  draft: "text-nyte-muted",
  funding: "text-nyte-gold",
  funded: "text-nyte-gold",
  locked: "text-nyte-gold",
  redeemed: "text-emerald-400",
  expired: "text-nyte-muted",
  canceled: "text-nyte-muted",
  refunded: "text-nyte-muted",
  active: "text-emerald-400",
  declined: "text-red-400",
};

function fmt(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

export default async function GiftsPage() {
  const isDemo = (await getDemoRole()) === "member";
  const user = await getSessionUser();
  const supabase = await createClient();

  const gifts = isDemo
    ? DEMO_GIFTS
    : (
        await supabase
          .from("gifts")
          .select("*")
          .or(`organizer_id.eq.${user!.id},recipient_id.eq.${user!.id}`)
          .order("created_at", { ascending: false })
      ).data;

  const sent = (gifts ?? []).filter((g) => g.organizer_id === user!.id);
  const received = (gifts ?? []).filter(
    (g) => g.recipient_id === user!.id && g.organizer_id !== user!.id
  );

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://nyteapp.com";

  return (
    <Container className="py-16">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl text-nyte-offwhite">Gifts</h1>
        <Button href="/gifting/new" size="sm">
          Give a night out
        </Button>
      </div>

      {/* Gifts I organised */}
      <section className="mt-10">
        <h2 className="text-xs uppercase tracking-widest text-nyte-muted">You organised</h2>

        {sent.length === 0 ? (
          <Card className="mt-4">
            <p className="text-sm text-nyte-muted">You haven&apos;t organised any gifts yet.</p>
            <Link
              href="/gifting/new"
              className="mt-4 inline-block text-sm text-nyte-gold hover:underline"
            >
              Start one now
            </Link>
          </Card>
        ) : (
          <div className="mt-4 space-y-4">
            {sent.map((gift) => {
              const pct = gift.target_amount > 0
                ? Math.min(100, Math.round((gift.balance / gift.target_amount) * 100))
                : 0;
              const shareUrl = `${appUrl}/g/${gift.id}`;
              const isActive = ["funding", "funded", "locked", "active"].includes(gift.status);

              return (
                <Card key={gift.id} interactive={false} className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-base text-nyte-offwhite">
                        {gift.recipient_name ?? "Gift"}
                      </p>
                      {gift.occasion && (
                        <p className="mt-0.5 text-sm text-nyte-muted">{gift.occasion}</p>
                      )}
                      <p className="mt-0.5 text-xs text-nyte-muted">
                        {new Date(gift.created_at).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <span className={`flex-shrink-0 text-xs font-medium ${STATUS_COLOR[gift.status]}`}>
                      {STATUS_LABEL[gift.status]}
                    </span>
                  </div>

                  {/* Funding progress */}
                  <div>
                    <div className="mb-1.5 flex items-baseline justify-between gap-2">
                      <span className="text-sm text-nyte-gold">
                        {fmt(gift.balance, gift.balance_currency)}
                      </span>
                      <span className="text-xs text-nyte-muted">
                        of {fmt(gift.target_amount, gift.balance_currency)} goal
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-nyte-surface-raised">
                      <div
                        className="h-full rounded-full bg-nyte-gold transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-1 text-right text-xs text-nyte-muted">{pct}% funded</p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-3 border-t border-nyte-border/60 pt-3">
                    {isActive && <CopyLinkButton url={shareUrl} />}
                    <Link
                      href={`/g/${gift.id}`}
                      className="text-xs text-nyte-muted hover:text-nyte-offwhite"
                    >
                      View gift page
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Gifts I received */}
      {received.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xs uppercase tracking-widest text-nyte-muted">Received</h2>
          <div className="mt-4 space-y-4">
            {received.map((gift) => (
              <Card key={gift.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-base text-nyte-offwhite">
                      {gift.occasion ?? "A night out"}
                    </p>
                    <p className="mt-0.5 text-sm text-nyte-gold">
                      {fmt(gift.balance, gift.balance_currency)} available
                    </p>
                  </div>
                  <span className={`flex-shrink-0 text-xs font-medium ${STATUS_COLOR[gift.status]}`}>
                    {STATUS_LABEL[gift.status]}
                  </span>
                </div>
                <div className="mt-4 border-t border-nyte-border/60 pt-3">
                  <Link
                    href={`/g/${gift.id}`}
                    className="text-sm text-nyte-gold hover:underline"
                  >
                    View gift →
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}
    </Container>
  );
}
