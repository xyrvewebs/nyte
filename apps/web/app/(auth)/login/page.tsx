"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error: otpError } = await supabase.auth.signInWithOtp({ phone });

    setLoading(false);
    if (otpError) {
      setError(otpError.message);
      return;
    }
    router.push(`/verify?phone=${encodeURIComponent(phone)}`);
  }

  return (
    <div>
      <h1 className="text-xl font-semibold">Sign in to NYTE</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
            Phone number
          </label>
          <input
            id="phone"
            type="tel"
            required
            placeholder="+15551234567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-nyte-gold px-4 py-2 text-black disabled:opacity-50"
        >
          {loading ? "Sending code..." : "Send code"}
        </button>
      </form>

      <div className="mt-6 space-y-2">
        <p className="text-center text-xs text-gray-400">
          Social login (Apple / Google) — configure providers in supabase/config.toml before
          enabling.
        </p>
      </div>
    </div>
  );
}
