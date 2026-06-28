import { getSupabaseAdmin } from "./supabaseAdmin.ts";

/** Direct user_roles query, mirroring review-vendor-kyb's existing check exactly. */
export async function isAdmin(
  admin: ReturnType<typeof getSupabaseAdmin>,
  userId: string
): Promise<boolean> {
  const { data } = await admin
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  return data !== null;
}
