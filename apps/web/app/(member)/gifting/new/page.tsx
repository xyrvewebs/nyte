import { createClient } from "@/lib/supabase/server";
import { getDemoRole } from "@/lib/auth/roles";
import { DEMO_VENUES_BY_ID } from "@/lib/demo/fixtures";
import { Container } from "@/components/ui/container";
import { GiftCreatorForm } from "./gift-creator-form";

export default async function NewGiftPage() {
  const isDemo = (await getDemoRole()) !== null;

  const { data: vendors } = isDemo
    ? { data: DEMO_VENUES_BY_ID }
    : await (await createClient()).from("vendors").select("id, name").order("name");

  return (
    <Container className="max-w-2xl py-16">
      <h1 className="font-display text-3xl text-nyte-offwhite">Give a night out</h1>
      <p className="mt-2 text-sm text-nyte-muted">
        Set it up, share the link, and watch the pool fill in real time.
      </p>

      <div className="mt-10">
        <GiftCreatorForm vendors={vendors ?? []} />
      </div>
    </Container>
  );
}
