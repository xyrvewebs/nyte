"use client";

import { useEffect, useRef, useState } from "react";
import QrScanner from "qr-scanner";

QrScanner.WORKER_PATH = "/qr-scanner-worker.min.js";

export function QrCamera({ onToken }: { onToken: (token: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<QrScanner | null>(null);
  const lastTokenRef = useRef<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const scanner = new QrScanner(
      video,
      (result) => {
        const raw = typeof result === "string" ? result : result.data;
        let token: string | null = null;
        try {
          const parsed = JSON.parse(raw);
          token = typeof parsed?.token === "string" ? parsed.token : null;
        } catch {
          // Not JSON — fall back to treating the whole payload as the
          // token itself, in case a code was shared as plain text.
          token = raw;
        }
        if (!token) return;

        // Debounce: the camera fires this callback many times per second
        // while pointed at the same code. Only forward a token when it's
        // actually new, so a held-up QR doesn't spam the preview endpoint.
        if (token === lastTokenRef.current) return;
        lastTokenRef.current = token;
        onToken(token);
      },
      { highlightScanRegion: true, highlightCodeOutline: true, maxScansPerSecond: 5 }
    );
    scannerRef.current = scanner;

    scanner.start().catch((err) => {
      setCameraError(err instanceof Error ? err.message : "Could not access camera");
    });

    return () => {
      scanner.stop();
      scanner.destroy();
      scannerRef.current = null;
    };
  }, [onToken]);

  if (cameraError) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
        {cameraError}. Check camera permissions and reload.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl bg-black">
      <video ref={videoRef} className="aspect-square w-full object-cover" muted playsInline />
    </div>
  );
}
