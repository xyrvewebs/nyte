"use client";

import { useCallback, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TierBadge } from "@/components/ui/tier-badge";
import { QrCamera } from "./qr-camera";

type Tier = "silver" | "gold" | "platinum" | "diamond";

type Preview = {
  tier: Tier | null;
  balance: number;
  balance_currency: string;
  status: string;
  recipient_name: string | null;
  occasion: string | null;
  offer: { type: "pct" | "fixed"; value: number } | null;
};

type RedeemResult = {
  redemption: { bill_amount: number; discount_applied: number; drawdown_amount: number };
  discount_applied: number;
  overage: number;
};

type Step = "scanning" | "loading" | "preview" | "success" | "error";

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

/**
 * Retries once on an actual network failure (fetch throwing, e.g. flaky
 * wifi) — never on a clean server response, since a 400 "expired"/"used"
 * answer retrying with the same body would just fail again identically.
 */
async function postWithRetry(url: string, body: unknown) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return res;
    } catch (err) {
      if (attempt === 1) throw err;
    }
  }
  throw new Error("unreachable");
}

export function RedeemScanner() {
  const [step, setStep] = useState<Step>("scanning");
  const [token, setToken] = useState<string | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [billAmount, setBillAmount] = useState("");
  const [result, setResult] = useState<RedeemResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | undefined>(undefined);
  const [confirming, setConfirming] = useState(false);
  const [tokenDead, setTokenDead] = useState(false);

  const handleToken = useCallback(async (scannedToken: string) => {
    setToken(scannedToken);
    setStep("loading");
    setError(null);
    try {
      const res = await postWithRetry("/api/vendor-redeem-preview", { token: scannedToken });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not read this code");
        setErrorCode(data.code);
        setStep("error");
        return;
      }
      setPreview(data);
      setStep("preview");
    } catch {
      setError("Couldn't reach the server — check your connection and try scanning again.");
      setErrorCode(undefined);
      setStep("error");
    }
  }, []);

  function reset() {
    setToken(null);
    setPreview(null);
    setBillAmount("");
    setResult(null);
    setError(null);
    setErrorCode(undefined);
    setConfirming(false);
    setTokenDead(false);
    setStep("scanning");
  }

  async function confirm() {
    if (!token) return;
    const amount = Number(billAmount);
    if (!amount || amount <= 0) {
      setError("Enter the bill amount first");
      return;
    }

    setConfirming(true);
    setError(null);
    try {
      const res = await postWithRetry("/api/vendor-redeem", { token, bill_amount: amount });
      const data = await res.json();
      if (!res.ok) {
        // Stay on the preview/bill-entry screen for anything retryable —
        // only an expired/used token is truly dead-ended, since the bill
        // amount and recipient context are still valid and worth keeping
        // on screen for every other failure (including a server hiccup).
        setError(data.error ?? "Could not complete redemption");
        setErrorCode(data.code);
        setTokenDead(data.code === "expired" || data.code === "used");
        setConfirming(false);
        return;
      }
      setResult(data);
      setStep("success");
    } catch {
      // A network failure here is always safe to retry by tapping Confirm
      // again: redeem-gift keys idempotency on the token itself, so the
      // same token resubmitted can never double-draw the balance.
      setError(
        "Couldn't reach the server. It's safe to tap Confirm again — this won't double-charge the balance."
      );
      setErrorCode(undefined);
      setConfirming(false);
    }
  }

  if (step === "scanning") {
    return (
      <div>
        <QrCamera onToken={handleToken} />
        <p className="mt-3 text-center text-sm text-nyte-muted">
          Point the camera at the recipient&apos;s QR code.
        </p>
      </div>
    );
  }

  if (step === "loading") {
    return <p className="text-center text-sm text-nyte-muted">Reading code...</p>;
  }

  if (step === "error") {
    const isExpiredOrUsed = errorCode === "expired" || errorCode === "used";
    return (
      <Card tone="notice">
        <p className="text-sm text-red-400">{error}</p>
        {isExpiredOrUsed && (
          <p className="mt-2 text-xs text-nyte-muted">
            Their QR refreshes automatically — ask them to show it again and rescan.
          </p>
        )}
        <Button size="sm" className="mt-4" onClick={reset}>
          {isExpiredOrUsed ? "Scan again" : "Try again"}
        </Button>
      </Card>
    );
  }

  if (step === "success" && result) {
    return (
      <Card tone="notice">
        <p className="font-display text-2xl text-nyte-gold">
          {result.overage > 0
            ? `Recipient owes ${formatCurrency(result.overage, preview?.balance_currency ?? "USD")}`
            : "$0 due"}
        </p>
        <p className="mt-2 text-sm text-nyte-muted">
          {formatCurrency(result.redemption.drawdown_amount, preview?.balance_currency ?? "USD")}{" "}
          covered by their NYTE gift
          {result.discount_applied > 0 &&
            ` (after a ${formatCurrency(result.discount_applied, preview?.balance_currency ?? "USD")} offer discount)`}
          .
        </p>
        <Button className="mt-6" onClick={reset}>
          Scan next
        </Button>
      </Card>
    );
  }

  if (step === "preview") {
    if (!preview) return null;

    const amount = Number(billAmount) || 0;
    const discountPreview =
      preview.offer?.type === "pct"
        ? Math.round(amount * (preview.offer.value / 100) * 100) / 100
        : preview.offer
          ? Math.min(preview.offer.value, amount)
          : 0;
    const effectiveBill = Math.max(amount - discountPreview, 0);
    const willOverage = effectiveBill > preview.balance;

    return (
      <Card>
        <div className="flex items-center justify-between">
          <div>
            {preview.tier && <TierBadge tier={preview.tier} />}
            <p className="mt-2 text-sm text-nyte-offwhite">
              {preview.recipient_name ?? "Recipient"}
              {preview.occasion ? ` — ${preview.occasion}` : ""}
            </p>
          </div>
          <p className="font-display text-xl text-nyte-gold">
            {formatCurrency(preview.balance, preview.balance_currency)}
          </p>
        </div>

        {preview.offer && (
          <p className="mt-3 text-xs text-nyte-gold">
            Offer applies:{" "}
            {preview.offer.type === "pct" ? `${preview.offer.value}% off` : `${formatCurrency(preview.offer.value, preview.balance_currency)} off`}
          </p>
        )}

        <label className="mt-6 block">
          <span className="text-sm font-medium text-nyte-muted">Bill amount</span>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            autoFocus
            value={billAmount}
            onChange={(e) => setBillAmount(e.target.value)}
            className="mt-1 w-full rounded border border-nyte-border bg-nyte-surface px-3 py-3 text-lg text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
          />
        </label>

        {amount > 0 && (
          <p className="mt-2 text-xs text-nyte-muted">
            {discountPreview > 0 && `After offer: ${formatCurrency(effectiveBill, preview.balance_currency)}. `}
            {willOverage
              ? `Gift balance covers ${formatCurrency(preview.balance, preview.balance_currency)} — recipient owes the rest.`
              : "Fully covered by their gift balance."}
          </p>
        )}

        {error && (
          <div className="mt-3">
            <p className="text-sm text-red-400">{error}</p>
            {tokenDead && (
              <p className="mt-1 text-xs text-nyte-muted">
                Their QR refreshes automatically — ask them to show it again and rescan.
              </p>
            )}
          </div>
        )}

        <div className="mt-6 flex gap-3">
          {!tokenDead && (
            <Button disabled={confirming} onClick={confirm}>
              {confirming ? "Confirming..." : "Confirm"}
            </Button>
          )}
          <button onClick={reset} className="text-sm text-nyte-muted hover:text-nyte-offwhite">
            {tokenDead ? "Rescan" : "Cancel"}
          </button>
        </div>
      </Card>
    );
  }

  return null;
}
