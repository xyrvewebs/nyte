"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

type Step = "loading" | "phone" | "otp" | "choose";

export function ClaimPanel({ giftId }: { giftId: string }) {
  const router = useRouter();
  const supabase = createClient();
  const [step, setStep] = useState<Step>("loading");
  const [phone, setPhone] = useState("");
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phoneMismatch, setPhoneMismatch] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setStep(session ? "choose" : "phone");
    });
  }, [supabase]);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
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
    setLoading(true);
    const { error: verifyError } = await supabase.auth.verifyOtp({
      phone,
      token,
      type: "sms",
    });
    setLoading(false);
    if (verifyError) {
      setError(verifyError.message);
      return;
    }
    setStep("choose");
  }

  async function claim() {
    setError(null);
    setPhoneMismatch(false);
    setLoading(true);
    const { data: session } = await supabase.auth.getSession();
    const res = await fetch("/api/gift-claim", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.session?.access_token}`,
      },
      body: JSON.stringify({ gift_id: giftId }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Could not claim this gift");
      setPhoneMismatch(res.status === 403);
      return;
    }
    router.refresh();
  }

  async function decline() {
    if (!window.confirm("Decline this gift? The organizer will be able to send it to someone else.")) {
      return;
    }
    setError(null);
    setPhoneMismatch(false);
    setLoading(true);
    const { data: session } = await supabase.auth.getSession();
    const res = await fetch("/api/gift-decline", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.session?.access_token}`,
      },
      body: JSON.stringify({ gift_id: giftId }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Could not decline this gift");
      setPhoneMismatch(res.status === 403);
      return;
    }
    router.refresh();
  }

  function verifyDifferentPhone() {
    setError(null);
    setPhoneMismatch(false);
    setPhone("");
    setToken("");
    setStep("phone");
  }

  if (step === "loading") return null;

  return (
    <div className="rounded-xl border border-nyte-gold/30 bg-nyte-gold/10 p-4">
      <p className="text-sm font-medium text-nyte-gold">This gift is ready to claim</p>

      {step === "phone" && (
        <form onSubmit={sendCode} className="mt-3 space-y-3">
          <p className="text-xs text-nyte-muted">Verify your phone number to claim it.</p>
          <input
            type="tel"
            required
            placeholder="+15551234567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
          <Button type="submit" size="sm" disabled={loading}>
            {loading ? "Sending..." : "Send code"}
          </Button>
        </form>
      )}

      {step === "otp" && (
        <form onSubmit={verifyCode} className="mt-3 space-y-3">
          <p className="text-xs text-nyte-muted">Enter the code sent to {phone}.</p>
          <input
            type="text"
            inputMode="numeric"
            required
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="w-full rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
          <Button type="submit" size="sm" disabled={loading}>
            {loading ? "Verifying..." : "Verify"}
          </Button>
        </form>
      )}

      {step === "choose" && (
        <div className="mt-3 space-y-3">
          {error && <p className="text-xs text-red-400">{error}</p>}
          {phoneMismatch && (
            <button
              onClick={verifyDifferentPhone}
              className="text-xs text-nyte-gold hover:underline"
            >
              Verify the phone number this was sent to
            </button>
          )}
          <div className="flex flex-wrap gap-3">
            <Button size="sm" disabled={loading} onClick={claim}>
              {loading ? "..." : "Claim this gift"}
            </Button>
            <button
              onClick={decline}
              disabled={loading}
              className="text-sm text-nyte-muted hover:text-red-400 disabled:opacity-50"
            >
              This isn&apos;t for me
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
