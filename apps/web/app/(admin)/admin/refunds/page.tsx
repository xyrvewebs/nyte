import { createClient } from "@/lib/supabase/server";
import { getDemoRole } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { AdminNav } from "../admin-nav";
import { GiftLookupForm } from "./gift-lookup-form";
import { RefundContributionButton } from "./refund-contribution-button";
import { DEMO_REFUND_GIFT, DEMO_REFUND_CONTRIBUTIONS } from "@/lib/demo/fixtures";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/watermelon/table";

export default async function AdminRefundsPage({
  searchParams: searchParamsPromise,
}: {
  searchParams: Promise<{ gift_id?: string }>;
}) {
  const searchParams = await searchParamsPromise;
  const isDemo = (await getDemoRole()) === "admin";
  const giftId = searchParams.gift_id;
  const supabase = await createClient();

  const [{ data: gift }, { data: contributions }] = !giftId
    ? [{ data: null }, { data: null }]
    : isDemo
      ? [{ data: DEMO_REFUND_GIFT }, { data: DEMO_REFUND_CONTRIBUTIONS }]
      : await Promise.all([
          supabase.from("gifts").select("*").eq("id", giftId).maybeSingle(),
          supabase
            .from("contributions")
            .select("*")
            .eq("gift_id", giftId)
            .order("created_at", { ascending: false }),
        ]);

  return (
    <Container className="py-16">
      <h1 className="font-display text-2xl text-nyte-offwhite">Refunds</h1>
      <div className="mt-4">
        <AdminNav />
      </div>

      <Card className="mt-8">
        <h2 className="font-display text-lg text-nyte-offwhite">Look up a gift</h2>
        <p className="mt-1 text-sm text-nyte-muted">
          Paste a gift id to view and refund its contributions.
        </p>
        <div className="mt-4">
          <GiftLookupForm initialGiftId={giftId} />
        </div>
      </Card>

      {giftId && (
        <Card className="mt-8">
          {!gift ? (
            <p className="text-sm text-nyte-muted">No gift found with that id.</p>
          ) : (
            <>
              <h2 className="font-display text-lg text-nyte-offwhite">
                {gift.recipient_name ?? "Gift"} — {gift.status}
              </h2>
              <p className="mt-1 text-xs text-nyte-muted">
                balance {gift.balance} {gift.balance_currency} of {gift.target_amount}
              </p>

              {(contributions ?? []).length === 0 ? (
                <p className="mt-4 text-sm text-nyte-muted">No contributions on this gift.</p>
              ) : (
                <div className="-mx-6 mt-4 overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(contributions ?? []).map((contribution) => (
                        <TableRow key={contribution.id}>
                          <TableCell className="text-nyte-offwhite">
                            {contribution.fiat_amount} {contribution.source_currency}
                          </TableCell>
                          <TableCell className="text-xs capitalize text-nyte-muted">
                            {contribution.status}
                            {contribution.note ? ` · ${contribution.note}` : ""}
                          </TableCell>
                          <TableCell className="text-right">
                            {contribution.status !== "refunded" && (
                              <RefundContributionButton contributionId={contribution.id} />
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </>
          )}
        </Card>
      )}
    </Container>
  );
}
