import { NextRequest, NextResponse } from "next/server";
import { createVendorOfferSchema, deleteVendorOfferSchema } from "@nyte/shared";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = createVendorOfferSchema.safeParse(body);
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

  const functionsUrl = process.env.SUPABASE_FUNCTIONS_URL!;

  const res = await fetch(`${functionsUrl}/create-vendor-offer`, {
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

export async function DELETE(req: NextRequest) {
  const body = await req.json();
  const parsed = deleteVendorOfferSchema.safeParse(body);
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

  const functionsUrl = process.env.SUPABASE_FUNCTIONS_URL!;

  const res = await fetch(`${functionsUrl}/delete-vendor-offer`, {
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
