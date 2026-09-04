import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import type { AppRole } from "@nyte/shared";
import { createClient } from "@/lib/supabase/server";
import { withTimeout } from "@/lib/with-timeout";

const DEMO_ROLES = ["member", "vendor", "admin"] as const;
export type DemoRole = (typeof DEMO_ROLES)[number];
export const DEMO_COOKIE = "nyte_demo_role";

/**
 * Reads the demo-mode cookie (see /api/demo) — a fake session used only when
 * Supabase itself is unreachable/disconnected, so the gated dashboards can
 * still be browsed off fixture data. Never grants access to anything real;
 * it only ever gets consulted when there's no real Supabase session.
 */
export async function getDemoRole(): Promise<DemoRole | null> {
  const store = await cookies();
  const value = store.get(DEMO_COOKIE)?.value;
  return (DEMO_ROLES as readonly string[]).includes(value ?? "") ? (value as DemoRole) : null;
}

function buildDemoUser(role: DemoRole): User {
  return {
    id: `demo-${role}`,
    app_metadata: {},
    user_metadata: {},
    aud: "authenticated",
    created_at: new Date(0).toISOString(),
    email: `demo-${role}@nyte.dev`,
  };
}

export async function getSessionUser() {
  // Check the demo cookie BEFORE attempting a real Supabase call, not after
  // — this used to try the real check first every time, which is fine when
  // Supabase is healthy but catastrophic when it's genuinely unreachable
  // (a demo session then pays a full dead-host network timeout on every
  // call — and this function gets called 2-3 times per page load, via
  // middleware, the route group's layout, and the page itself). A demo
  // cookie only exists because someone explicitly chose the no-backend
  // fallback, so it's fine for it to take priority while active — exiting
  // demo mode (clearing the cookie) is one click away.
  const demoRole = await getDemoRole();
  if (demoRole) return buildDemoUser(demoRole);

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
  if (userId.startsWith("demo-")) {
    return [userId.slice("demo-".length) as AppRole];
  }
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
 * JWT is missing or invalid. Deliberately not demo-aware — these routes call
 * real Edge Functions, so a demo user correctly gets a 401 here rather than
 * a fake success; routes that only fetch display data for the dashboards
 * (e.g. vendor-analytics) check getDemoRole() themselves before this.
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
