import { describe, expect, it, vi } from "vitest";
import { DailyBudget, SlidingWindowLimiter } from "@/lib/server/memory-limits";

vi.mock("server-only", () => ({}));

describe("SlidingWindowLimiter", () => {
  it("allows the limit per window for each visitor, then refuses until the window moves on", () => {
    let now = 0;
    const limiter = new SlidingWindowLimiter(10, 3_600_000, () => now);
    for (let i = 0; i < 10; i += 1) expect(limiter.take("a")).toBe(true);
    expect(limiter.take("a")).toBe(false);
    expect(limiter.take("b")).toBe(true);
    now = 3_600_001;
    expect(limiter.take("a")).toBe(true);
  });
});

describe("DailyBudget", () => {
  it("never accepts reservations beyond the daily cap", () => {
    const budget = new DailyBudget(2_000_000, () => Date.UTC(2026, 11, 17, 10));
    const accepted = Array.from({ length: 1_000 }, () => budget.reserve(3_000)).filter(Boolean);
    expect(accepted).toHaveLength(666);
    expect(budget.reserve(3_000)).toBeNull();
  });

  it("returns unspent reservation once the real cost is known", () => {
    const budget = new DailyBudget(10_000, () => Date.UTC(2026, 11, 17));
    const id = budget.reserve(10_000)!;
    expect(budget.reserve(1)).toBeNull();
    budget.settle(id, 4_000);
    expect(budget.reserve(6_000)).not.toBeNull();
    expect(budget.reserve(1)).toBeNull();
  });

  it("starts afresh each UTC day", () => {
    let now = Date.UTC(2026, 11, 17, 23, 59);
    const budget = new DailyBudget(10_000, () => now);
    expect(budget.reserve(10_000)).not.toBeNull();
    now = Date.UTC(2026, 11, 18, 0, 1);
    expect(budget.reserve(10_000)).not.toBeNull();
  });
});
