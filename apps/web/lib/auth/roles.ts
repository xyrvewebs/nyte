import { redirect } from "next/navigation";
import type { AppRole } from "@nyte/shared";
import { createClient } from "@/lib/supabase/server";

export async function getSessionUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function getUserRoles(userId: string): Promise<AppRole[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  if (error) throw error;
  return (data ?? []).map((row) => row.role as AppRole);
}

/**
 * Server-side guard for use at the top of a route group's layout.tsx.
 * Redirects to /login if unauthenticated, or /403 if the role is missing.
 */
export async function requireRole(role: AppRole) {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in");

  const roles = await getUserRoles(user.id);
  if (!roles.includes(role)) redirect("/403");

  return { user, roles };
}

export async function requireSession() {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in");
  return user;
}
