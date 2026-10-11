import { NextRequest, NextResponse } from "next/server";
import { createDealSchema, updateDealSchema } from "@nyte/shared";
import { requireApiAuth } from "@/lib/auth/roles";

export async function POST(req: NextRequest) {
  return proxy(req, createDealSchema, "create-deal");
}

export async function PATCH(req: NextRequest) {
  return proxy(req, updateDealSchema, "update-deal");
}

async function proxy(
  req: NextRequest,
  schema: typeof createDealSchema | typeof updateDealSchema,
  fn: string
) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const auth = await requireApiAuth();
  if (!auth) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  const { session } = auth;

  const functionsUrl = process.env.SUPABASE_FUNCTIONS_URL!;

  const res = await fetch(`${functionsUrl}/${fn}`, {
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
