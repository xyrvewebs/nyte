import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth/roles";

export async function POST() {
  const auth = await requireApiAuth();
  if (!auth) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  const { session } = auth;

  const functionsUrl = process.env.SUPABASE_FUNCTIONS_URL!;

  const res = await fetch(`${functionsUrl}/create-connect-account`, {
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
