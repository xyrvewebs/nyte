import { getSupabaseAdmin } from "./supabaseAdmin.ts";

/**
 * Resolves "my vendor" for the calling user — checked as staff first
 * (the common case: most callers of the redemption flow are scan-only
 * staff, not owners), falling back to ownership. Returns null if the
 * caller has neither relationship to any vendor.
 */
export async function resolveCallerVendorId(
  admin: ReturnType<typeof getSupabaseAdmin>,
  userId: string
): Promise<string | null> {
  const { data: staffRow } = await admin
    .from("vendor_staff")
    .select("vendor_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (staffRow) return staffRow.vendor_id;

  const { data: ownedVendor } = await admin
    .from("vendors")
    .select("id")
    .eq("owner_id", userId)
    .maybeSingle();
  return ownedVendor?.id ?? null;
}
