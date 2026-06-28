"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function ConnectPayoutsButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function connect() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/vendor-connect", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not connect payouts");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not connect payouts");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Button size="sm" onClick={connect} disabled={loading}>
        {loading ? "Connecting..." : "Connect payouts"}
      </Button>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}
