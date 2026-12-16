import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { readDatabaseEnv } from "./env";

let client: SupabaseClient | null = null;

/** Server-side only. Returns null until Supabase is configured, so callers must handle its absence. */
export function getDatabase(): SupabaseClient | null {
  if (client) return client;
  const env = readDatabaseEnv();
  if (!env) return null;
  client = createClient(env.url, env.secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}
