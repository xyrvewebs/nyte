/**
 * Client-side counterpart to getDemoRole() in lib/auth/roles.ts.
 *
 * Every interactive control in the gated dashboards ultimately calls a real
 * API route or the browser Supabase client, both of which are dead while the
 * backend is disconnected — a demo visitor clicking them would otherwise get
 * an indefinite spinner (dead-host timeout) or a cryptic "Not signed in".
 * Rather than thread an isDemoMode prop down through ~30 components, each one
 * reads the same cookie the server does. The cookie is deliberately not
 * httpOnly (see /api/demo) precisely so this is possible, and it never grants
 * access to anything — it only ever selects a canned response.
 *
 * Call this inside event handlers or effects only, never during render: it
 * reads document.cookie, which doesn't exist during SSR and would therefore
 * produce a hydration mismatch.
 */
const DEMO_COOKIE = "nyte_demo_role";
const DEMO_ROLES = ["member", "vendor", "admin"] as const;

export type DemoRole = (typeof DEMO_ROLES)[number];

export const DEMO_NOTICE = "Demo mode — not wired to a backend.";

export function demoRoleClient(): DemoRole | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${DEMO_COOKIE}=`));
  const value = match?.slice(DEMO_COOKIE.length + 1);
  return (DEMO_ROLES as readonly string[]).includes(value ?? "")
    ? (value as DemoRole)
    : null;
}

export function isDemoClient(): boolean {
  return demoRoleClient() !== null;
}
