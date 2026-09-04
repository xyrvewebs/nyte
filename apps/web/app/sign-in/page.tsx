import Link from "next/link";
import { Card } from "@/components/ui/card";
import { AuthForm } from "@/components/auth/auth-form";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-nyte-bg px-6">
      <div className="w-full max-w-sm">
        <Card>
          <h1 className="font-display text-2xl text-nyte-offwhite">Sign in</h1>
          <p className="mt-2 text-sm text-nyte-muted">
            Welcome back. We&apos;ll email you a secure link — no password needed.
          </p>

          <div className="mt-6">
            <AuthForm mode="sign-in" />
          </div>

          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-nyte-border" />
            <span className="text-xs uppercase tracking-wider text-nyte-muted">or</span>
            <span className="h-px flex-1 bg-nyte-border" />
          </div>

          <GoogleSignInButton />

          <p className="mt-6 text-center text-sm text-nyte-muted">
            New to NYTE?{" "}
            <Link href="/sign-up" className="text-nyte-gold hover:underline">
              Create an account
            </Link>
          </p>
        </Card>

        <div className="mt-6 rounded-card border border-nyte-border bg-nyte-surface-raised p-5 text-center">
          <p className="text-xs uppercase tracking-wider text-nyte-muted">Or just look around</p>
          <p className="mt-2 text-xs text-nyte-muted">
            No account needed — browse the product with sample data.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {/* Plain <a>, not next/link — Link prefetches hrefs it can see on
                the page, and prefetching /api/demo would silently execute
                its side effect (setting the cookie) for whichever role gets
                prefetched last, overwriting whatever the visitor actually
                clicked. */}
            <a
              href="/api/demo?role=member"
              className="rounded-chip border border-nyte-border px-4 py-2 text-xs font-medium text-nyte-offwhite transition-colors duration-snap hover:border-nyte-gold hover:text-nyte-gold"
            >
              View as Member
            </a>
            <a
              href="/api/demo?role=vendor"
              className="rounded-chip border border-nyte-border px-4 py-2 text-xs font-medium text-nyte-offwhite transition-colors duration-snap hover:border-nyte-gold hover:text-nyte-gold"
            >
              View as Vendor
            </a>
            <a
              href="/api/demo?role=admin"
              className="rounded-chip border border-nyte-border px-4 py-2 text-xs font-medium text-nyte-offwhite transition-colors duration-snap hover:border-nyte-gold hover:text-nyte-gold"
            >
              View as Admin
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
