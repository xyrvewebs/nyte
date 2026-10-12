import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getDemoRole } from "@/lib/auth/roles";
import { demoPublicGift } from "@/lib/demo/fixtures";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Card } from "@/components/ui/card";
import { TierBadge } from "@/components/ui/tier-badge";
import { GiftProgress } from "./gift-progress";
import { ContributeForm } from "./contribute-form";
import { ClaimPanel } from "./claim-panel";

export default async function GiftPage({ params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params = await paramsPromise;
  // Public page, but still demo-aware: the member dashboard links straight
  // here for every gift it lists, so without this every one of those links
  // would 404 while the backend is disconnected.
  const isDemo = (await getDemoRole()) !== null;

  const gift = isDemo
    ? demoPublicGift(params.id)
    : await (async () => {
        const supabase = await createClient();
        const { data, error } = await supabase
          .schema("app")
          .rpc("get_public_gift", { p_gift_id: params.id });
        return error ? null : data?.[0];
      })();

  if (!gift) {
    notFound();
  }

  return (
    <Section className="pt-40 sm:pt-48">
      <Container size="narrow">
        <Card tone="notice">
          {gift.tier && (
            <div className="mb-4">
              <TierBadge tier={gift.tier} />
            </div>
          )}

          <h1 className="font-display text-3xl text-nyte-offwhite">
            A night out for {gift.recipient_name}
          </h1>
          {gift.occasion && <p className="mt-1 text-nyte-muted">{gift.occasion}</p>}
          {gift.venue_name && (
            <p className="mt-1 text-sm text-nyte-muted">At {gift.venue_name}</p>
          )}

          {gift.message && (
            <p className="mt-6 rounded-xl border border-nyte-border bg-nyte-surface px-4 py-3 text-sm leading-relaxed text-nyte-offwhite">
              &ldquo;{gift.message}&rdquo;
            </p>
          )}

          <div className="mt-8">
            <GiftProgress
              giftId={gift.id}
              currency={gift.balance_currency}
              initial={{
                balance: gift.balance,
                target_amount: gift.target_amount,
                status: gift.status,
              }}
            />
          </div>

          {gift.deadline && (
            <p className="mt-3 text-xs text-nyte-muted">
              Deadline: {new Date(gift.deadline).toLocaleDateString()}
            </p>
          )}

          {gift.status === "active" && !gift.is_claimed && (
            <div className="mt-8">
              <ClaimPanel giftId={gift.id} />
            </div>
          )}

          {gift.status === "declined" && (
            <p className="mt-8 rounded-xl border border-nyte-border bg-nyte-surface px-4 py-3 text-sm text-nyte-muted">
              This gift was declined and is waiting for the organizer to choose a new recipient.
            </p>
          )}

          <div className="mt-8 border-t border-nyte-border pt-8">
            <ContributeForm giftId={gift.id} initialStatus={gift.status} />
          </div>
        </Card>
      </Container>
    </Section>
  );
}
