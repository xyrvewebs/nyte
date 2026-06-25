import { NextRequest, NextResponse } from "next/server";
import { createGiftContributionSchema } from "@nyte/shared";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = createGiftContributionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const functionsUrl = process.env.SUPABASE_FUNCTIONS_URL!;

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (session) {
    headers.Authorization = `Bearer ${session.access_token}`;
  }

  const res = await fetch(`${functionsUrl}/create-gift-contribution-session`, {
    method: "POST",
    headers,
    body: JSON.stringify(parsed.data),
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
