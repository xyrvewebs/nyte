import { NextRequest, NextResponse } from "next/server";
import { createCheckoutSessionSchema } from "@nyte/shared";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = createCheckoutSessionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  // e.g. http://localhost:54321/functions/v1 locally, or
  // https://<project>.supabase.co/functions/v1 against a hosted project.
  const functionsUrl = process.env.SUPABASE_FUNCTIONS_URL!;

  const res = await fetch(`${functionsUrl}/create-checkout-session`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify(parsed.data),
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
