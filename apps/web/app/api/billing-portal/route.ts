import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";

export async function POST() {
  const auth = await requireApiAuth();
  if (!auth) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  const { session } = auth;

  // Block demo accounts from hitting Stripe
  const supabase = await createClient();
  const { data: sub } = await supabase
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", session.user.id)
    .maybeSingle();
  if (sub?.stripe_customer_id?.startsWith("cus_demo_")) {
    return NextResponse.json({ error: "Billing management is disabled for the demo account." }, { status: 400 });
  }

  const functionsUrl = process.env.SUPABASE_FUNCTIONS_URL!;

  const res = await fetch(`${functionsUrl}/billing-portal-session`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({}),
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
