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
  matcher: ["/account/:path*", "/gifting/new", "/vendor", "/admin/:path*"],
};
