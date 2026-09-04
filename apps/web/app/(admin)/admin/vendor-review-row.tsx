"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Database } from "@nyte/shared";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/watermelon/table";

type Vendor = Database["public"]["Tables"]["vendors"]["Row"];

export function VendorReviewRow({
  vendor,
  isDemoMode = false,
}: {
  vendor: Vendor;
  isDemoMode?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<"verified" | "rejected" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function review(decision: "verified" | "rejected") {
    setError(null);
    if (isDemoMode) {
      setError("Demo mode — not wired to a backend.");
      return;
    }
    setLoading(decision);
    try {
      const res = await fetch("/api/admin/vendor-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vendor_id: vendor.id, decision }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not review this vendor");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not review this vendor");
    } finally {
      setLoading(null);
    }
  }

  return (
    <TableRow>
      <TableCell>
        <p className="font-medium text-nyte-offwhite">{vendor.name}</p>
        <p className="text-xs capitalize text-nyte-muted">
          {vendor.category} · {(vendor.tier_eligibility ?? []).join(", ") || "no tiers set"}
        </p>
        {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
      </TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-2">
          <Button size="sm" disabled={loading !== null} onClick={() => review("verified")}>
            {loading === "verified" ? "..." : "Approve"}
          </Button>
          <button
            onClick={() => review("rejected")}
            disabled={loading !== null}
            className="rounded-full border border-nyte-border px-4 py-2 text-sm text-nyte-muted hover:border-red-400 hover:text-red-400 disabled:opacity-50"
          >
            {loading === "rejected" ? "..." : "Reject"}
          </button>
        </div>
      </TableCell>
    </TableRow>
  );
}
