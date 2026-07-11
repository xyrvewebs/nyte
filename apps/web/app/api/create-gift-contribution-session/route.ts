import { NextRequest, NextResponse } from "next/server";
import { createGiftContributionSchema } from "@nyte/shared";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = createGiftContributionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  // The Edge Function accepts guest contributions (no auth required), but
  // we forward the bearer token if a session exists so the contributor_id
  // can be resolved server-side.
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const res = await fetch(
    `${process.env.SUPABASE_FUNCTIONS_URL!}/create-gift-contribution-session`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(session ? { Authorization: `Bearer ${session.access_token}` } : {}),
      },
      body: JSON.stringify(parsed.data),
    }
  );

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
