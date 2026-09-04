import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { publicOrigin } from "@/lib/public-origin";

export async function middleware(request: NextRequest) {
  // "nyte_demo_role" must match DEMO_COOKIE in lib/auth/roles.ts — inlined
  // rather than imported so this edge-runtime middleware never pulls in
  // that module's next/headers/next/navigation/supabase-js dependencies.
  //
  // Checked BEFORE the real Supabase call, not after: this used to always
  // call supabase.auth.getUser() first regardless of the demo cookie, which
  // is fine when Supabase is healthy but catastrophic when it's genuinely
  // unreachable — every gated request then paid a full dead-host network
  // timeout here on top of the same check happening again in the route
  // group's layout and the page itself. A demo cookie only exists because
  // someone explicitly chose the no-backend fallback, so skip the real
  // check entirely while it's set.
  const hasDemoSession = Boolean(request.cookies.get("nyte_demo_role")?.value);

  // API routes are never gated here — each one does its own requireApiAuth().
  // The one thing worth doing centrally is answering a demo visitor's write
  // attempts: every mutation route forwards to a real Edge Function and would
  // otherwise hang on the dead host until it times out. Returning the notice
  // here covers all ~30 of them at once, and because every caller already
  // renders `data.error` on a non-OK response, each button surfaces it inline
  // without needing to know demo mode exists.
  if (request.nextUrl.pathname.startsWith("/api/")) {
    const isMutation = ["POST", "PUT", "PATCH", "DELETE"].includes(request.method);
    // Exempt: /api/demo* is how demo mode is entered and left, and
    // /api/vendor-analytics is a POST that only *reads* dashboard numbers —
    // it checks getDemoRole() itself and returns fixture data, so guarding it
    // here would blank out the vendor dashboard's charts.
    const isExempt =
      request.nextUrl.pathname.startsWith("/api/demo") ||
      request.nextUrl.pathname === "/api/vendor-analytics";
    if (hasDemoSession && isMutation && !isExempt) {
      return NextResponse.json(
        { error: "Demo mode — not wired to a backend." },
        { status: 400 }
      );
    }
    return NextResponse.next({ request });
  }

  if (hasDemoSession) {
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // getUser() (not getSession()) actually validates the JWT against the
  // server rather than just trusting the cookie, which matters here since
  // this is the gate deciding whether to let the request through at all.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    // new URL("/sign-in", request.url) resolves against Netlify's internal
    // per-deploy invocation host (not the public domain) and sends browsers
    // to an unreachable address — see lib/public-origin.ts.
    const redirectUrl = new URL("/sign-in", publicOrigin(request));
    redirectUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}

export const config = {
  // "/vendor" only (not "/vendor/:path*") — /vendor/staff/accept/[token] is
  // a deliberately public page (the invitee may have no account yet) and
  // must not get caught by this gate. The dashboard itself still enforces
  // its own session check via requireSession() in (vendor)/layout.tsx.
  //
  // "/gifting/new" only (not "/gifting/:path*") — bare "/gifting" is the
  // public marketing pitch page in (marketing)/gifting/page.tsx (its own CTA
  // deliberately points signed-out visitors to /sign-up); only the actual
  // gift-creation form at /gifting/new needs a session. That page also lives
  // under (member), so requireRole("member") in (member)/layout.tsx guards
  // it independently of this matcher too — this isn't its only gate, just
  // the one that runs before the redirect to the member layout at all.
  // "/api/:path*" is matched only so demo-mode writes can be answered with a
  // notice instead of hanging (see above) — the handler returns early for
  // every other API request without touching Supabase, so real API auth is
  // unchanged and still enforced by each route's own requireApiAuth().
  matcher: ["/account/:path*", "/gifting/new", "/vendor", "/admin/:path*", "/api/:path*"],
};
