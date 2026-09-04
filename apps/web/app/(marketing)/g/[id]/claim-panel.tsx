"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isDemoClient, DEMO_NOTICE } from "@/lib/demo/client";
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
  const [showDeclineConfirm, setShowDeclineConfirm] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [declined, setDeclined] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setStep(session ? "choose" : "phone");
    });
  }, [supabase]);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    // Phone OTP talks to Supabase Auth directly, so the middleware's demo
    // guard doesn't cover it.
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
    setClaimed(true);
    router.refresh();
  }

  async function decline() {
    if (!showDeclineConfirm) {
      setShowDeclineConfirm(true);
      return;
    }
    setShowDeclineConfirm(false);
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
    setDeclined(true);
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

  if (claimed) {
    return (
      <div className="rounded-xl border border-nyte-gold/40 bg-nyte-gold/10 p-5 text-center">
        <p className="font-display text-lg text-nyte-gold">Gift claimed!</p>
        <p className="mt-1.5 text-sm text-nyte-muted">
          Head to your account to see your gift and get your QR code.
        </p>
        <a
          href="/account/gifts"
          className="mt-4 inline-flex items-center gap-1.5 rounded-chip border border-nyte-gold/50 bg-nyte-gold/10 px-5 py-2 text-sm font-medium text-nyte-gold transition-colors duration-snap hover:bg-nyte-gold/20"
        >
          View my gifts &rarr;
        </a>
      </div>
    );
  }

  if (declined) {
    return (
      <div className="rounded-xl border border-nyte-border bg-nyte-surface p-5 text-center">
        <p className="text-sm text-nyte-muted">You declined this gift.</p>
      </div>
    );
  }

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
          {showDeclineConfirm ? (
            <div className="rounded-card border border-red-500/30 bg-red-500/8 p-3">
              <p className="text-xs text-nyte-muted">
                The organizer will be able to send this to someone else.
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => setShowDeclineConfirm(false)}
                  className="cursor-pointer rounded-chip border border-nyte-border px-3 py-1.5 text-xs text-nyte-muted transition-colors duration-snap hover:text-nyte-offwhite"
                >
                  Cancel
                </button>
                <button
                  onClick={decline}
                  disabled={loading}
                  className="cursor-pointer rounded-chip border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs text-red-400 transition-colors duration-snap hover:bg-red-500/20 disabled:opacity-50"
                >
                  {loading ? "..." : "Yes, decline"}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              <Button size="sm" disabled={loading} onClick={claim}>
                {loading ? "..." : "Claim this gift"}
              </Button>
              <button
                onClick={decline}
                disabled={loading}
                className="cursor-pointer text-sm text-nyte-muted transition-colors duration-snap hover:text-red-400 disabled:opacity-50"
              >
                This isn&apos;t for me
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
