import { createClient } from "@/lib/supabase/server";
import { getSessionUser, getDemoRole } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SignOutButton } from "@/components/sign-out-button";
import { ManageBillingLink } from "../manage-billing-link";
import { CancelControl } from "../cancel-control";
import { ProfileForm } from "./profile-form";
import { DEMO_MEMBER_PROFILE, DEMO_SUBSCRIPTION } from "@/lib/demo/fixtures";

const TIER_LABEL: Record<string, string> = {
  silver: "Silver",
  gold: "Gold",
  platinum: "Platinum",
  diamond: "Diamond",
};

export default async function SettingsPage() {
  const isDemo = (await getDemoRole()) === "member";
  const user = await getSessionUser();
  const supabase = await createClient();

  const [{ data: profile }, { data: subscription }] = isDemo
    ? [{ data: DEMO_MEMBER_PROFILE }, { data: DEMO_SUBSCRIPTION }]
    : await Promise.all([
        supabase
          .from("users")
          .select("display_name, email, phone, city, current_tier, kyc_status")
          .eq("id", user!.id)
          .single(),
        supabase
          .from("subscriptions")
          .select("*")
          .eq("user_id", user!.id)
          .in("status", ["active", "trialing", "past_due"])
          .order("started_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);

  const tier = profile?.current_tier ?? null;
  const periodEnd = subscription?.current_period_end
    ? new Date(subscription.current_period_end).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <Container size="narrow" className="py-12">
      <h1 className="font-display text-2xl text-nyte-offwhite">Settings</h1>

      {/* Profile */}
      <section className="mt-8">
        <h2 className="mb-4 text-xs font-medium uppercase tracking-widest text-nyte-muted">
          Profile
        </h2>
        <Card>
          <ProfileForm
            displayName={profile?.display_name ?? null}
            email={profile?.email ?? user!.email ?? null}
            phone={profile?.phone ?? null}
            city={profile?.city ?? null}
          />
        </Card>
      </section>

      {/* Membership */}
      <section className="mt-8">
        <h2 className="mb-4 text-xs font-medium uppercase tracking-widest text-nyte-muted">
          Membership
        </h2>
        <Card tone={tier ? "notice" : "default"}>
          {tier ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-display text-lg text-nyte-offwhite">
                    {TIER_LABEL[tier]} membership
                  </p>
                  {subscription && (
                    <p className="mt-0.5 text-sm text-nyte-muted">
                      {subscription.interval === "annual" ? "Annual" : "Monthly"} ·{" "}
                      {subscription.status === "past_due" ? (
                        <span className="text-red-400">Payment failed</span>
                      ) : subscription.cancel_at_period_end ? (
                        <span className="text-nyte-gold">Ends {periodEnd}</span>
                      ) : (
                        <span>Renews {periodEnd}</span>
                      )}
                    </p>
                  )}
                </div>
                <span className="rounded-full border border-nyte-gold/30 bg-nyte-gold/10 px-3 py-1 text-xs font-medium capitalize text-nyte-gold">
                  {tier}
                </span>
              </div>

              <div className="flex flex-wrap items-start gap-4 border-t border-nyte-border/60 pt-4">
                <ManageBillingLink />
                <Button href="/membership" size="sm" variant="ghost">
                  Change plan
                </Button>
              </div>
              <div className="border-t border-nyte-border/60 pt-4">
                <CancelControl subscription={subscription} />
              </div>
            </div>
          ) : (
            <div>
              <p className="text-sm text-nyte-muted">You don&apos;t have an active membership.</p>
              <Button href="/membership" size="sm" className="mt-4">
                Become a member
              </Button>
            </div>
          )}
        </Card>
      </section>

      {/* Account */}
      <section className="mt-8">
        <h2 className="mb-4 text-xs font-medium uppercase tracking-widest text-nyte-muted">
          Account
        </h2>
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-nyte-offwhite">Sign out</p>
              <p className="mt-0.5 text-xs text-nyte-muted">
                You&apos;ll be returned to the sign-in page.
              </p>
            </div>
            <div className="-mr-2">
              <SignOutButton />
            </div>
          </div>
        </Card>
      </section>
    </Container>
  );
}
