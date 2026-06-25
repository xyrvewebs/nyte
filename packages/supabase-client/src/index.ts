import { createClient, type SupabaseClientOptions } from "@supabase/supabase-js";
import type { Database } from "@nyte/shared";

export type NyteSupabaseClient = ReturnType<typeof createClient<Database>>;

export function createSupabaseClient(
  url: string,
  anonKey: string,
  options?: SupabaseClientOptions<"public">
): NyteSupabaseClient {
  if (!url || !anonKey) {
    throw new Error(
      "Supabase URL and anon key are required. Check your .env file against .env.example."
    );
  }
  return createClient<Database>(url, anonKey, options);
}

export type { Database } from "@nyte/shared";
