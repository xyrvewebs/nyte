"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Database } from "@nyte/shared";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/watermelon/table";

type Region = Database["public"]["Tables"]["regions"]["Row"];

export function RegionForm({ region }: { region?: Region }) {
  const router = useRouter();
  const [name, setName] = useState(region?.name ?? "");
  const [slug, setSlug] = useState(region?.slug ?? "");
  const [active, setActive] = useState(region?.active ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(overrides?: Partial<{ active: boolean }>) {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/region", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: region?.id,
          name,
          slug,
          active: overrides?.active ?? active,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not save region");
      if (!region) {
        setName("");
        setSlug("");
        setActive(true);
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save region");
    } finally {
      setSaving(false);
    }
  }

  if (region) {
    return (
      <TableRow>
        <TableCell>
          <p className="font-medium text-nyte-offwhite">{region.name}</p>
          <p className="text-xs text-nyte-muted">{region.slug}</p>
          {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
        </TableCell>
        <TableCell className="text-right">
          <Button
            size="sm"
            variant={region.active ? "ghost" : "primary"}
            disabled={saving}
            onClick={() => {
              setActive(!active);
              save({ active: !active });
            }}
          >
            {saving ? "..." : active ? "Deactivate" : "Activate"}
          </Button>
        </TableCell>
      </TableRow>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="flex flex-wrap items-end gap-3"
    >
      <input
        type="text"
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
      />
      <input
        type="text"
        placeholder="slug-like-this"
        value={slug}
        onChange={(e) => setSlug(e.target.value)}
        className="rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
      />
      <Button size="sm" type="submit" disabled={saving}>
        {saving ? "Adding..." : "Add region"}
      </Button>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </form>
  );
}
