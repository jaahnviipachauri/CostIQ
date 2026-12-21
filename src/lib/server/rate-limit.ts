import "server-only";
import { getDatabase } from "./db";
import { SlidingWindowLimiter } from "./memory-limits";

/** The one database call this module makes: the take_rate_limit function from migration 0003. */
export interface RateLimitDatabase {
  rpc(
    name: "take_rate_limit",
    args: { p_scope: string; p_key_hash: string; p_limit: number; p_window_seconds: number },
  ): PromiseLike<{ data: unknown; error: { message: string } | null }>;
}

export interface RateLimiter {
  take(keyHash: string): Promise<boolean>;
}

interface Options {
  /** Keeps counts for different endpoints apart, such as "reports" or "leads". */
  scope: string;
  limit: number;
  windowMs: number;
  database?: () => RateLimitDatabase | null;
}

/**
 * A limit shared by every copy of the server, kept in Supabase. On Vercel each request can land on a different
 * copy, so an in-memory count alone protects only one of them. The key is already a one-way hash of the caller's
 * address. If the database is not configured, or the call fails (for example before migration 0003 has been run),
 * it falls back to the in-memory count for this copy: never worse than before, and never blocks everyone.
 */
export function createRateLimiter({ scope, limit, windowMs, database = getDatabase as () => RateLimitDatabase | null }: Options): RateLimiter {
  const fallback = new SlidingWindowLimiter(limit, windowMs);
  const windowSeconds = Math.ceil(windowMs / 1_000);

  return {
    async take(keyHash) {
      const db = database();
      if (!db) return fallback.take(keyHash);
      try {
        const { data, error } = await db.rpc("take_rate_limit", {
          p_scope: scope,
          p_key_hash: keyHash,
          p_limit: limit,
          p_window_seconds: windowSeconds,
        });
        if (error || typeof data !== "boolean") {
          console.error("Shared rate limit unavailable; using this server's own count");
          return fallback.take(keyHash);
        }
        return data;
      } catch {
        console.error("Shared rate limit unavailable; using this server's own count");
        return fallback.take(keyHash);
      }
    },
  };
}
