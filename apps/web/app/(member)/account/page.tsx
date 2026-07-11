import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth/roles";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { AccountHero } from "./account-hero";
import { BenefitsUnlocked } from "./benefits-unlocked";
import { PlanPicker } from "./plan-picker";
import { NytecoinSummary } from "./nytecoin-summary";
import { GiftsList } from "./gifts-list";
import { ActiveGifts } from "./active-gifts";
import { BookingsList } from "./bookings-list";
import { CheckoutBanner } from "./checkout-banner";

export default async function AccountPage() {
  const user = await getSessionUser();
  const supabase = await createClient();

  const [
    { data: profile },
    { data: subscription },
    { data: entitlements },
    { data: nytecoinEntries },
    { data: gifts },
    { data: bookings },
  ] = await Promise.all([
    supabase
      .from("users")
      .select("current_tier, display_name, city")
      .eq("id", user!.id)
      .single(),
    supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", user!.id)
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from("tier_entitlements").select("*"),
    supabase
      .from("nytecoin_ledger")
      .select("*")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false })
      .limit(8),
    supabase
      .from("gifts")
      .select("*")
      .or(`organizer_id.eq.${user!.id},recipient_id.eq.${user!.id}`)
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("bookings")
      .select("*")
      .eq("user_id", user!.id)
      .order("scheduled_for", { ascending: false })
      .limit(6),
  ]);

  const currentTier = profile?.current_tier ?? null;
  const nytecoinBalance = nytecoinEntries?.[0]?.balance_after ?? 0;

  const vendorIds = Array.from(new Set((bookings ?? []).map((b) => b.vendor_id)));
  const { data: vendors } = vendorIds.length
    ? await supabase.from("vendors").select("id, name").in("id", vendorIds)
    : { data: [] as { id: string; name: string }[] };
  const vendorsById = new Map((vendors ?? []).map((v) => [v.id, v]));

  return (
    <Container className="py-16">
      <CheckoutBanner />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-nyte-offwhite">
            {profile?.display_name ? `Welcome back, ${profile.display_name}` : "Welcome back"}
          </h1>
          {profile?.city && <p className="mt-1 text-sm text-nyte-muted">{profile.city}</p>}
        </div>

        {currentTier && (
          <div className="flex flex-wrap gap-3">
            <Button href="/account/shop" variant="ghost" size="sm">
              Shop
            </Button>
            <Button href="/account/book" variant="ghost" size="sm">
              Book a table
            </Button>
            <Button href="/account/concierge" variant="ghost" size="sm">
              Concierge
            </Button>
            <Button href="/account/rewards" variant="ghost" size="sm">
              Redeem NYTECoin
            </Button>
            <Button href="/account/gifts" variant="ghost" size="sm">
              My gifts
            </Button>
          </div>
        )}
      </div>

      <div className="mt-8">
        <AccountHero
          subscription={subscription ?? null}
          currentTier={currentTier}
          nytecoinBalance={nytecoinBalance}
        />
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="animate-fade-up [animation-delay:60ms]">
            <ActiveGifts
              gifts={(gifts ?? []).filter((g) => g.recipient_id === user!.id && g.status === "active")}
            />
          </div>
          <div className="animate-fade-up [animation-delay:120ms]">
            <PlanPicker subscription={subscription ?? null} />
          </div>
          <div className="animate-fade-up [animation-delay:180ms]">
            <BenefitsUnlocked entitlements={entitlements ?? []} currentTier={currentTier} />
          </div>
        </div>

        <div className="space-y-8">
          <div className="animate-fade-up [animation-delay:200ms]">
            <NytecoinSummary entries={nytecoinEntries ?? []} />
          </div>
          <div className="animate-fade-up [animation-delay:280ms]">
            <GiftsList gifts={gifts ?? []} currentUserId={user!.id} />
          </div>
          <div className="animate-fade-up [animation-delay:360ms]">
            <BookingsList bookings={bookings ?? []} vendorsById={vendorsById} />
          </div>
        </div>
      </div>
    </Container>
  );
}
