"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function GiftQrCode({ url }: { url: string }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(url, { margin: 1, width: 240, color: { dark: "#0A0908", light: "#F4EFE6" } })
      .then((value) => {
        if (!cancelled) setDataUrl(value);
      })
      .catch(() => {
        if (!cancelled) setDataUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [url]);

  if (!dataUrl) {
    return <div className="h-[240px] w-[240px] rounded-xl bg-nyte-surface" />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={dataUrl} alt="Scan to open this gift" className="rounded-xl" width={240} height={240} />
  );
}
