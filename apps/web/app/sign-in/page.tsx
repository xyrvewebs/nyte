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
      </div>
    </div>
  );
}
