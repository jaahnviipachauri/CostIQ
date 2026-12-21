import { describe, expect, it, vi } from "vitest";
import { createRateLimiter, type RateLimitDatabase } from "@/lib/server/rate-limit";

vi.mock("server-only", () => ({}));

/** A stand-in for the database function: counts hits per scope and key, like the SQL does. */
function fakeDatabase(): RateLimitDatabase & { calls: unknown[] } {
  const hits = new Map<string, number>();
  const calls: unknown[] = [];
  return {
    calls,
    async rpc(name, args) {
      calls.push({ name, args });
      const key = `${args.p_scope}:${args.p_key_hash}`;
      const count = hits.get(key) ?? 0;
      if (count >= args.p_limit) return { data: false, error: null };
      hits.set(key, count + 1);
      return { data: true, error: null };
    },
  };
}

const failingDatabase: RateLimitDatabase = {
  async rpc() {
    return { data: null, error: { message: "function public.take_rate_limit does not exist" } };
  },
};

describe("rate limiter", () => {
  it("asks the database, with the scope, key, limit and window in seconds", async () => {
    const db = fakeDatabase();
    const limiter = createRateLimiter({ scope: "leads", limit: 2, windowMs: 3_600_000, database: () => db });
    expect(await limiter.take("abc")).toBe(true);
    expect(db.calls[0]).toEqual({
      name: "take_rate_limit",
      args: { p_scope: "leads", p_key_hash: "abc", p_limit: 2, p_window_seconds: 3_600 },
    });
  });

  it("refuses once the database says the limit is reached, so every server copy shares one count", async () => {
    const db = fakeDatabase();
    const a = createRateLimiter({ scope: "leads", limit: 2, windowMs: 3_600_000, database: () => db });
    const b = createRateLimiter({ scope: "leads", limit: 2, windowMs: 3_600_000, database: () => db });
    expect(await a.take("abc")).toBe(true);
    expect(await b.take("abc")).toBe(true);
    expect(await a.take("abc")).toBe(false);
    expect(await b.take("other")).toBe(true);
  });

  it("keeps scopes apart", async () => {
    const db = fakeDatabase();
    const leads = createRateLimiter({ scope: "leads", limit: 1, windowMs: 1_000, database: () => db });
    const reports = createRateLimiter({ scope: "reports", limit: 1, windowMs: 1_000, database: () => db });
    expect(await leads.take("abc")).toBe(true);
    expect(await reports.take("abc")).toBe(true);
  });

  it("falls back to the in-memory limit when the database call fails, rather than blocking or letting everything through", async () => {
    const limiter = createRateLimiter({ scope: "leads", limit: 2, windowMs: 3_600_000, database: () => failingDatabase });
    expect(await limiter.take("abc")).toBe(true);
    expect(await limiter.take("abc")).toBe(true);
    expect(await limiter.take("abc")).toBe(false);
  });

  it("falls back to the in-memory limit when a database call throws", async () => {
    const throwing: RateLimitDatabase = {
      async rpc() {
        throw new Error("network down");
      },
    };
    const limiter = createRateLimiter({ scope: "leads", limit: 1, windowMs: 3_600_000, database: () => throwing });
    expect(await limiter.take("abc")).toBe(true);
    expect(await limiter.take("abc")).toBe(false);
  });

  it("uses the in-memory limit when no database is configured", async () => {
    const limiter = createRateLimiter({ scope: "leads", limit: 1, windowMs: 3_600_000, database: () => null });
    expect(await limiter.take("abc")).toBe(true);
    expect(await limiter.take("abc")).toBe(false);
  });
});
