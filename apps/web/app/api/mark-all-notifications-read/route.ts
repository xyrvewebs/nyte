import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";

export async function POST() {
  const auth = await requireApiAuth();
  if (!auth) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const supabase = await createClient();
  const { error } = await supabase.schema("app").rpc("mark_all_notifications_read");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
