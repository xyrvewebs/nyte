import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth, getDemoRole } from "@/lib/auth/roles";
import { DEMO_VENDOR_ANALYTICS } from "@/lib/demo/fixtures";

export async function POST(_req: NextRequest) {
  if ((await getDemoRole()) === "vendor") {
    return NextResponse.json(DEMO_VENDOR_ANALYTICS);
  }

  const auth = await requireApiAuth();
  if (!auth) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  const { session } = auth;

  const functionsUrl = process.env.SUPABASE_FUNCTIONS_URL!;

  const res = await fetch(`${functionsUrl}/vendor-analytics`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
