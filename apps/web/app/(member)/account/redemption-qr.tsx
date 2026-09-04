"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { createClient } from "@/lib/supabase/client";
import { isDemoClient } from "@/lib/demo/client";

const REMINT_INTERVAL_MS = 25_000;

export function RedemptionQr({ giftId }: { giftId: string }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;

    async function mint() {
      try {
        // Demo mode: /api/redemption-token needs a real session and would
        // 401, leaving this panel showing an error where the QR should be.
        // The code is generated client-side anyway, so render one off a
        // stand-in token — it just won't scan as valid at a real venue.
        if (isDemoClient()) {
          const demoQr = await QRCode.toDataURL(
            JSON.stringify({ gift_id: giftId, token: "demo-token" }),
            { margin: 1, width: 240, color: { dark: "#0A0908", light: "#F4EFE6" } }
          );
          if (cancelled) return;
          setDataUrl(demoQr);
          setError(null);
          return;
        }

        const { data: session } = await supabase.auth.getSession();
        const res = await fetch("/api/redemption-token", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.session?.access_token}`,
          },
          body: JSON.stringify({ gift_id: giftId }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          throw new Error(data.error ?? "Could not load redemption code");
        }

        const qr = await QRCode.toDataURL(JSON.stringify({ gift_id: giftId, token: data.token }), {
          margin: 1,
          width: 240,
          color: { dark: "#0A0908", light: "#F4EFE6" },
        });
        if (cancelled) return;
        setDataUrl(qr);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        // Stop polling on failure instead of hammering the endpoint every
        // 25s forever (e.g. the gift stopped being redeemable mid-display)
        // — "Try again" below restarts it deliberately.
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setError(err instanceof Error ? err.message : "Could not load redemption code");
      }
    }

    mint();
    timerRef.current = setInterval(mint, REMINT_INTERVAL_MS);

    return () => {
      cancelled = true;
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [giftId, retryCount]);

  if (error) {
    return (
      <div className="text-center">
        <p className="text-sm text-red-400">{error}</p>
        <button
          onClick={() => {
            setError(null);
            setRetryCount((n) => n + 1);
          }}
          className="mt-2 text-xs text-nyte-gold hover:underline"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!dataUrl) {
    return <div className="h-[240px] w-[240px] rounded-xl bg-nyte-surface" />;
  }

  return (
    <div className="text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={dataUrl} alt="Redemption code" className="rounded-xl" width={240} height={240} />
      <p className="mt-2 text-xs text-nyte-muted">Refreshes automatically — show this at the venue.</p>
    </div>
  );
}
