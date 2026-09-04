"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Database } from "@nyte/shared";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/watermelon/table";

type Vendor = Database["public"]["Tables"]["vendors"]["Row"];

export function VendorSuspensionToggle({
  vendor,
  isDemoMode = false,
}: {
  vendor: Vendor;
  isDemoMode?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const suspended = vendor.suspended_at !== null;

  async function toggle() {
    setError(null);
    if (isDemoMode) {
      setError("Demo mode — not wired to a backend.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/vendor-suspension", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vendor_id: vendor.id, suspended: !suspended }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not update suspension");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update suspension");
    } finally {
      setLoading(false);
    }
  }

  return (
    <TableRow>
      <TableCell>
        <p className="font-medium text-nyte-offwhite">{vendor.name}</p>
        <p className="text-xs capitalize text-nyte-muted">
          {vendor.category} · {suspended ? "Suspended" : "Active"}
        </p>
        {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
      </TableCell>
      <TableCell className="text-right">
        <Button
          size="sm"
          variant={suspended ? "primary" : "ghost"}
          disabled={loading}
          onClick={toggle}
        >
          {loading ? "..." : suspended ? "Reinstate" : "Suspend"}
        </Button>
      </TableCell>
    </TableRow>
  );
}
