"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { postWithRetry } from "./post-with-retry";

type Preview = {
  headline: string;
  whats_included: string[];
  promo_price: number;
  original_price: number;
  min_age: number | null;
  member_name: string | null;
  status: "claimed" | "redeemed";
  redeemed_at: string | null;
  expired: boolean;
  blackout_today: boolean;
};

// The scanning device's calendar date — blackout dates are venue-local days.
const localDate = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD
const formatTime = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

export function DealClaimRedeem({ code, onDone }: { code: string; onDone: () => void }) {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState<{ redeemed_at: string; already_redeemed: boolean } | null>(null);

  useEffect(() => {
    let cancelled = false;
    postWithRetry("/api/vendor-redeem-deal", { code, local_date: localDate(), confirm: false })
      .then(async (res) => {
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) setError(data.error ?? "Could not read this code");
        else setPreview(data);
      })
      .catch(() => {
        if (!cancelled) setError("Couldn't reach the server — check your connection and scan again.");
      });
    return () => {
      cancelled = true;
    };
  }, [code]);

  async function confirm() {
    setConfirming(true);
    setError(null);
    try {
      const res = await postWithRetry("/api/vendor-redeem-deal", {
        code,
        local_date: localDate(),
        confirm: true,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not redeem this deal");
      setDone(data);
    } catch (err) {
      // Safe to retry: a repeat confirm on the same code is a no-op server-side.
      setError(err instanceof Error ? err.message : "Could not redeem this deal");
    } finally {
      setConfirming(false);
    }
  }

  if (done && preview) {
    return (
      <Card tone="notice">
        <p className="font-display text-2xl text-nyte-gold">
          {done.already_redeemed ? "Already redeemed" : `Collect $${preview.promo_price.toFixed(2)}`}
        </p>
        <p className="mt-2 text-sm text-nyte-muted">
          {done.already_redeemed
            ? `This deal was redeemed ${formatTime(done.redeemed_at)}.`
            : `${preview.headline} — redeemed. The member pays you the deal price directly.`}
        </p>
        <Button className="mt-6" onClick={onDone}>
          Scan next
        </Button>
      </Card>
    );
  }

  if (!preview) {
    return error ? (
      <Card tone="notice">
        <p className="text-sm text-red-400">{error}</p>
        <Button size="sm" className="mt-4" onClick={onDone}>
          Scan again
        </Button>
      </Card>
    ) : (
      <p className="text-center text-sm text-nyte-muted">Reading code...</p>
    );
  }

  const blocker =
    preview.status === "redeemed"
      ? `Already redeemed${preview.redeemed_at ? ` ${formatTime(preview.redeemed_at)}` : ""}.`
      : preview.expired
        ? "This deal has expired."
        : preview.blackout_today
          ? "This deal isn't valid today (blackout date)."
          : null;

  return (
    <Card>
      <p className="text-xs uppercase tracking-wide text-nyte-muted">NYTE deal</p>
      <h2 className="mt-1 font-display text-xl leading-snug text-nyte-offwhite">{preview.headline}</h2>
      <p className="mt-2 text-sm">
        <span className="text-nyte-gold">${preview.promo_price.toFixed(2)}</span>{" "}
        <span className="text-xs text-nyte-muted line-through">${preview.original_price.toFixed(2)}</span>
        {preview.member_name && <span className="text-nyte-muted"> · {preview.member_name}</span>}
      </p>

      {preview.whats_included.length > 0 && (
        <ul className="mt-4 space-y-1 text-sm text-nyte-muted">
          {preview.whats_included.map((item) => (
            <li key={item}>· {item}</li>
          ))}
        </ul>
      )}

      {preview.min_age != null && (
        <p className="mt-4 text-sm text-nyte-gold">Check ID — {preview.min_age}+ only.</p>
      )}

      {blocker && <p className="mt-4 text-sm text-red-400">{blocker}</p>}
      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      <div className="mt-6 flex gap-3">
        {!blocker && (
          <Button disabled={confirming} onClick={confirm}>
            {confirming ? "Redeeming..." : "Redeem deal"}
          </Button>
        )}
        <button onClick={onDone} className="text-sm text-nyte-muted hover:text-nyte-offwhite">
          {blocker ? "Scan next" : "Cancel"}
        </button>
      </div>
    </Card>
  );
}
