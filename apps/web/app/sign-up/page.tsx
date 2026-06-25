import Link from "next/link";
import { Card } from "@/components/ui/card";
import { AuthForm } from "@/components/auth/auth-form";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-nyte-bg px-6">
      <div className="w-full max-w-sm">
        <Card>
          <h1 className="font-display text-2xl text-nyte-offwhite">Create your account</h1>
          <p className="mt-2 text-sm text-nyte-muted">
            Enter your email and we&apos;ll send you a link to get started — no password needed.
          </p>

          <div className="mt-6">
            <AuthForm mode="sign-up" />
          </div>

          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-nyte-border" />
            <span className="text-xs uppercase tracking-wider text-nyte-muted">or</span>
            <span className="h-px flex-1 bg-nyte-border" />
          </div>

          <GoogleSignInButton />

          <p className="mt-6 text-center text-sm text-nyte-muted">
            Already a member?{" "}
            <Link href="/sign-in" className="text-nyte-gold hover:underline">
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
