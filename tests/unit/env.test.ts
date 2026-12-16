import { describe, expect, it, vi } from "vitest";
import { readDatabaseEnv } from "@/lib/server/env";

vi.mock("server-only", () => ({}));

describe("readDatabaseEnv", () => {
  it("returns null when the database is not configured", () => {
    expect(readDatabaseEnv({})).toBeNull();
  });

  it("names the missing setting when only one is present", () => {
    expect(() => readDatabaseEnv({ SUPABASE_URL: "https://x.supabase.co" })).toThrow("SUPABASE_SECRET_KEY");
  });

  it("rejects a URL that is not HTTPS, except on this machine", () => {
    const key = { SUPABASE_SECRET_KEY: "test-key" };
    expect(() => readDatabaseEnv({ ...key, SUPABASE_URL: "http://example.com" })).toThrow("SUPABASE_URL");
    expect(readDatabaseEnv({ ...key, SUPABASE_URL: "http://127.0.0.1:54321" })?.url).toBe("http://127.0.0.1:54321");
  });
});
