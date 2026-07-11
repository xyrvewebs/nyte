"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

function FieldRow({
  label,
  name,
  defaultValue,
  editing,
  placeholder,
}: {
  label: string;
  name: string;
  defaultValue: string | null | undefined;
  editing: boolean;
  placeholder?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
      <span className="text-sm text-nyte-muted">{label}</span>
      {editing ? (
        <input
          name={name}
          defaultValue={defaultValue ?? ""}
          placeholder={placeholder ?? label}
          className="w-48 rounded-md border border-nyte-gold/40 bg-nyte-surface-raised px-3 py-1.5 text-right text-sm text-nyte-offwhite placeholder-nyte-muted/60 outline-none transition-[border-color] duration-snap focus:border-nyte-gold sm:w-56"
        />
      ) : (
        <span className="text-sm text-nyte-offwhite">
          {defaultValue ?? <span className="text-nyte-muted">—</span>}
        </span>
      )}
    </div>
  );
}

export function ProfileForm({
  displayName,
  email,
  phone,
  city,
}: {
  displayName: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
}) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  function handleCancel() {
    formRef.current?.reset();
    setEditing(false);
    setError(null);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const display_name = (fd.get("display_name") as string).trim();
    const city = (fd.get("city") as string).trim();

    startTransition(async () => {
      setError(null);
      const res = await fetch("/api/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(display_name ? { display_name } : {}),
          ...(city ? { city } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to save");
        return;
      }
      setEditing(false);
      router.refresh();
    });
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit}>
      <div className="divide-y divide-nyte-border/60">
        <FieldRow
          label="Name"
          name="display_name"
          defaultValue={displayName}
          editing={editing}
          placeholder="Your name"
        />
        {/* Email and phone are identity fields — not editable here */}
        <div className="flex items-center justify-between gap-4 py-3">
          <span className="text-sm text-nyte-muted">Email</span>
          <span className="text-sm text-nyte-offwhite">{email ?? <span className="text-nyte-muted">—</span>}</span>
        </div>
        <div className="flex items-center justify-between gap-4 py-3">
          <span className="text-sm text-nyte-muted">Phone</span>
          <span className="text-sm text-nyte-offwhite">{phone ?? <span className="text-nyte-muted">—</span>}</span>
        </div>
        <FieldRow
          label="City"
          name="city"
          defaultValue={city}
          editing={editing}
          placeholder="Your city"
        />
      </div>

      {error && <p className="mt-3 text-xs text-red-400">{error}</p>}

      <div className="mt-4 flex items-center justify-end gap-3 border-t border-nyte-border/60 pt-4">
        {editing ? (
          <>
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-chip border border-nyte-border px-4 py-1.5 text-xs font-medium text-nyte-muted transition-colors hover:text-nyte-offwhite"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-chip border border-nyte-gold/40 bg-nyte-gold/10 px-4 py-1.5 text-xs font-medium text-nyte-gold transition-colors hover:bg-nyte-gold/20 disabled:opacity-50"
            >
              {isPending ? "Saving…" : "Save"}
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="rounded-chip border border-nyte-border px-4 py-1.5 text-xs font-medium text-nyte-muted transition-colors hover:border-nyte-gold/40 hover:text-nyte-gold"
          >
            Edit profile
          </button>
        )}
      </div>
    </form>
  );
}
