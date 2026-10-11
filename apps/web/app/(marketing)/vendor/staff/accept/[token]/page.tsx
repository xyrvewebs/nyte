import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getDemoRole } from "@/lib/auth/roles";
import { demoPublicStaffInvite } from "@/lib/demo/fixtures";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Card } from "@/components/ui/card";
import { AcceptInvitePanel } from "./accept-invite-panel";

export default async function VendorStaffAcceptPage({
  params: paramsPromise,
}: {
  params: Promise<{ token: string }>;
}) {
  const params = await paramsPromise;
  const isDemo = (await getDemoRole()) !== null;

  const invite = isDemo
    ? demoPublicStaffInvite(params.token)
    : await (async () => {
        const supabase = await createClient();
        const { data, error } = await supabase
          .schema("app")
          .rpc("get_public_staff_invite", { p_token: params.token });
        return error ? null : data?.[0];
      })();

  if (!invite) {
    notFound();
  }

  return (
    <Section className="pt-40 sm:pt-48">
      <Container size="narrow">
        <Card tone="notice">
          <h1 className="font-display text-2xl text-nyte-offwhite">
            Join {invite.vendor_name} on NYTE
          </h1>
          <p className="mt-2 text-sm text-nyte-muted">
            Invited as staff (ending in {invite.phone_last4}) — {invite.role.replace("_", " ")}{" "}
            access.
          </p>

          <div className="mt-6">
            {invite.is_valid ? (
              <AcceptInvitePanel token={params.token} />
            ) : (
              <p className="text-sm text-nyte-muted">
                This invite is no longer valid — it may have expired, already been accepted, or
                been revoked. Ask the venue owner to send a new one.
              </p>
            )}
          </div>
        </Card>
      </Container>
    </Section>
  );
}
