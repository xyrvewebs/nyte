"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Database } from "@nyte/shared";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type StoreItem = Database["public"]["Tables"]["store_items"]["Row"];

export function StoreItemsManager({ items: initialItems }: { items: StoreItem[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function createItem(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !price || Number(price) <= 0) {
      setError("Enter a name and a positive price");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/store-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description: description || undefined, price: Number(price) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not add item");
      setItems((prev) => [data.item, ...prev]);
      setName("");
      setDescription("");
      setPrice("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add item");
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleActive(item: StoreItem) {
    setTogglingId(item.id);
    setError(null);
    try {
      const res = await fetch("/api/store-items", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item_id: item.id, active: !item.active }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not update item");
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, active: !item.active } : i))
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update item");
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <Card>
      <h2 className="font-display text-lg text-nyte-offwhite">Menu / items</h2>

      {items.length === 0 ? (
        <p className="mt-2 text-sm text-nyte-muted">No items yet.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between text-sm">
              <span className={item.active ? "text-nyte-offwhite" : "text-nyte-muted line-through"}>
                {item.name} — ${item.price.toFixed(2)}
              </span>
              <button
                onClick={() => toggleActive(item)}
                disabled={togglingId === item.id}
                className="text-xs text-nyte-muted hover:text-nyte-gold"
              >
                {togglingId === item.id ? "..." : item.active ? "Deactivate" : "Activate"}
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={createItem} className="mt-6 space-y-3 border-t border-nyte-border pt-4">
        <input
          type="text"
          placeholder="Item name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
        />
        <input
          type="text"
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
        />
        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="w-full rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite focus:border-nyte-gold focus:outline-none"
        />
        {error && <p className="text-sm text-red-400">{error}</p>}
        <Button size="sm" type="submit" disabled={submitting}>
          {submitting ? "Adding..." : "Add item"}
        </Button>
      </form>
    </Card>
  );
}
