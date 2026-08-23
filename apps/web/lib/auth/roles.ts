import { redirect } from "next/navigation";
import type { AppRole } from "@nyte/shared";
import { createClient } from "@/lib/supabase/server";
import { withTimeout } from "@/lib/with-timeout";

export async function getSessionUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/**
 * Same session check, but bounded — for public pages that only use the
 * result to pick a header state (Sign In vs. My Account) and must never
 * block rendering on a slow/unreachable auth backend. Never use this for
 * an actual authorization decision; requireSession()/requireRole() (which
 * always wait for the real answer) are what gate access.
 */
export async function getSessionUserFast(timeoutMs = 2000) {
  return withTimeout(getSessionUser(), timeoutMs, null);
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

/**
 * For API route handlers: validates the JWT server-side (getUser, not just
 * cookie-trusting getSession), then returns { user, session } so the caller
 * can forward session.access_token to Edge Functions. Returns null when the
 * JWT is missing or invalid.
 */
export async function requireApiAuth() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session ? { user, session } : null;
}
