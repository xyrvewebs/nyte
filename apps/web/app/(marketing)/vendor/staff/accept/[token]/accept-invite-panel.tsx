"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isDemoClient, DEMO_NOTICE } from "@/lib/demo/client";
import { Button } from "@/components/ui/button";

type Step = "loading" | "phone" | "otp" | "ready";

export function AcceptInvitePanel({ token }: { token: string }) {
  const router = useRouter();
  const supabase = createClient();
  const [step, setStep] = useState<Step>("loading");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setStep(session ? "ready" : "phone");
    });
  }, [supabase]);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    // Supabase Auth directly — not covered by the middleware's demo guard.
    if (isDemoClient()) {
      setError(DEMO_NOTICE);
      return;
    }
    setLoading(true);
    const { error: otpError } = await supabase.auth.signInWithOtp({ phone });
    setLoading(false);
    if (otpError) {
      setError(otpError.message);
      return;
    }
    setStep("otp");
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (isDemoClient()) {
      setError(DEMO_NOTICE);
      return;
    }
    setLoading(true);
    const { error: verifyError } = await supabase.auth.verifyOtp({
      phone,
      token: otp,
      type: "sms",
    });
    setLoading(false);
    if (verifyError) {
      setError(verifyError.message);
      return;
    }
    setStep("ready");
  }

  async function accept() {
    setError(null);
    setLoading(true);
    const { data: session } = await supabase.auth.getSession();
    const res = await fetch("/api/vendor-staff-accept", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.session?.access_token}`,
      },
      body: JSON.stringify({ token }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Could not accept this invite");
      return;
    }
    setAccepted(true);
    router.refresh();
  }

  if (accepted) {
    return (
      <p className="rounded-xl border border-nyte-gold/30 bg-nyte-gold/10 px-4 py-3 text-sm text-nyte-gold">
        You&apos;re in. <a href="/vendor" className="underline">Go to your dashboard</a>.
      </p>
    );
  }

  if (step === "loading") return null;

  return (
    <div className="rounded-xl border border-nyte-border bg-nyte-surface p-4">
      {step === "phone" && (
        <form onSubmit={sendCode} className="space-y-3">
          <p className="text-xs text-nyte-muted">Verify the phone number this invite was sent to.</p>
          <input
            type="tel"
            required
            placeholder="+15551234567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded border border-nyte-border bg-nyte-bg px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
          <Button type="submit" size="sm" disabled={loading}>
            {loading ? "Sending..." : "Send code"}
          </Button>
        </form>
      )}

      {step === "otp" && (
        <form onSubmit={verifyCode} className="space-y-3">
          <p className="text-xs text-nyte-muted">Enter the code sent to {phone}.</p>
          <input
            type="text"
            inputMode="numeric"
            required
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="w-full rounded border border-nyte-border bg-nyte-bg px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
          <Button type="submit" size="sm" disabled={loading}>
            {loading ? "Verifying..." : "Verify"}
          </Button>
        </form>
      )}

      {step === "ready" && (
        <div className="space-y-3">
          {error && <p className="text-xs text-red-400">{error}</p>}
          <Button size="sm" disabled={loading} onClick={accept}>
            {loading ? "..." : "Accept invite"}
          </Button>
        </div>
      )}
    </div>
  );
}
