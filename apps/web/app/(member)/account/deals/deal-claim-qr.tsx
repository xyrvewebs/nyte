"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

// Same { token } payload shape as the gift QR, so the vendor's existing
// camera reads it unchanged; the "deal_" prefix routes it to the deal flow.
export function DealClaimQr({ code }: { code: string }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    QRCode.toDataURL(JSON.stringify({ token: code }), {
      margin: 1,
      width: 240,
      color: { dark: "#0A0908", light: "#F4EFE6" },
    }).then(setDataUrl, () => setDataUrl(null));
  }, [code]);

  return (
    <div className="flex h-[200px] w-[200px] items-center justify-center rounded-card bg-[#F4EFE6] p-2">
      {dataUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={dataUrl} alt="Deal QR code — show this at the venue" className="h-full w-full" />
      ) : (
        <span className="text-xs text-black/50">Loading…</span>
      )}
    </div>
  );
}
