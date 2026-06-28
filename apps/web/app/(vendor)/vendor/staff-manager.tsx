"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Database } from "@nyte/shared";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type VendorStaff = Database["public"]["Tables"]["vendor_staff"]["Row"];
type VendorStaffInvite = Database["public"]["Tables"]["vendor_staff_invites"]["Row"];

export function StaffManager({
  staff,
  pendingInvites,
}: {
  staff: VendorStaff[];
  pendingInvites: VendorStaffInvite[];
}) {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function invite(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const res = await fetch("/api/vendor-staff-invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not send invite");
      setNotice(data.sms_sent ? "Invite sent." : "Invite created, but the SMS failed to send.");
      setPhone("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send invite");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <h2 className="font-display text-lg text-nyte-offwhite">Team</h2>

      <ul className="mt-4 space-y-2">
        {staff.length === 0 && <p className="text-sm text-nyte-muted">No staff yet.</p>}
        {staff.map((s) => (
          <li key={s.id} className="flex items-center justify-between text-sm">
            <span className="text-nyte-offwhite">Staff member</span>
            <span className="text-xs capitalize text-nyte-muted">{s.role.replace("_", " ")}</span>
          </li>
        ))}
      </ul>

      {pendingInvites.length > 0 && (
        <div className="mt-4 border-t border-nyte-border pt-4">
          <p className="text-xs font-medium uppercase tracking-wider text-nyte-muted">
            Pending invites
          </p>
          <ul className="mt-2 space-y-1">
            {pendingInvites.map((i) => (
              <li key={i.id} className="text-xs text-nyte-muted">
                Sent {new Date(i.created_at).toLocaleDateString()} · expires{" "}
                {new Date(i.expires_at).toLocaleDateString()}
              </li>
            ))}
          </ul>
        </div>
      )}

      <form onSubmit={invite} className="mt-6 flex gap-2">
        <input
          type="tel"
          required
          placeholder="+15551234567"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="flex-1 rounded border border-nyte-border bg-nyte-surface px-3 py-2 text-sm text-nyte-offwhite placeholder:text-nyte-muted focus:border-nyte-gold focus:outline-none"
        />
        <Button type="submit" size="sm" disabled={loading}>
          {loading ? "..." : "Invite"}
        </Button>
      </form>
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
      {notice && !error && <p className="mt-2 text-xs text-nyte-gold">{notice}</p>}
    </Card>
  );
}
