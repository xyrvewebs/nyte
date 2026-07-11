"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const router = useRouter();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/sign-in");
  }

  return (
    <button
      onClick={signOut}
      className="w-full px-4 py-2.5 text-left text-sm text-nyte-muted transition-colors duration-snap hover:bg-nyte-surface-raised hover:text-nyte-offwhite"
    >
      Sign out
    </button>
  );
}
