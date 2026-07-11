"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [usePassword, setUsePassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (usePassword && password) {
      const { data: pwData, error: pwError } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (pwError) { setError(pwError.message); return; }
      if (pwData.user) {
        const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", pwData.user.id);
        if (roles?.some((r) => r.role === "admin")) {
          window.location.href = "/admin";
          return;
        }
      }
      window.location.href = "/account";
      return;
    }

    const { error: otpError } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/account` },
    });
    setLoading(false);
    if (otpError) { setError(otpError.message); return; }
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <p className="text-sm text-nyte-muted">
        Check <span className="text-nyte-offwhite">{email}</span> for a link to{" "}
        {mode === "sign-up" ? "finish creating your account" : "sign in"}.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-nyte-muted">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 w-full rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-nyte-offwhite placeholder:text-nyte-muted focus:border-nyte-gold focus:outline-none"
        />
      </div>

      {usePassword && (
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-nyte-muted">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-nyte-offwhite placeholder:text-nyte-muted focus:border-nyte-gold focus:outline-none"
          />
        </div>
      )}

      {error && <p className="text-sm text-red-400">{error}</p>}

      <Button type="submit" disabled={loading} className="w-full">
        {loading
          ? usePassword ? "Signing in…" : "Sending link…"
          : usePassword ? "Sign in" : "Send magic link"}
      </Button>

      <button
        type="button"
        onClick={() => { setUsePassword((v) => !v); setError(null); setPassword(""); }}
        className="w-full text-center text-xs text-nyte-muted transition-colors hover:text-nyte-gold"
      >
        {usePassword ? "Use magic link instead" : "Use password instead"}
      </button>
    </form>
  );
}
