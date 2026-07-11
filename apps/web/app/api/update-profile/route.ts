import { NextRequest, NextResponse } from "next/server";
import { updateProfileSchema } from "@nyte/shared";
import { requireApiAuth } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const auth = await requireApiAuth();
  if (!auth) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const supabase = await createClient();
  const { error } = await supabase.schema("app").rpc("update_profile", {
    p_display_name: parsed.data.display_name ?? "",
    p_city: parsed.data.city ?? "",
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
