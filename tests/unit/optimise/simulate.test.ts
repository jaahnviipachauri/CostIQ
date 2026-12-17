import { describe, expect, it } from "vitest";
import { priceLine } from "@/lib/engine/price";
import { SCENARIOS, paybackMonths, simulateLine, simulateWorkload, type Assumptions } from "@/lib/optimise/simulate";
import { BIG, MID, SMALL, TWIN, catalogue, line } from "./fixtures";

const NONE: Assumptions = { switchTo: "quality-setting", routedShare: 0, inputTrim: 0, outputTrim: 0 };
const outcome = (result: ReturnType<typeof simulateLine>, strategy: string) => {
  if (!result.ok) throw new Error(result.reason);
  return result.outcomes.find((item) => item.strategy === strategy)!;
};
const ok = (result: ReturnType<typeof simulateLine>) => {
  if (!result.ok) throw new Error(result.reason);
  return result;
};

describe("simulateLine", () => {
  it("finds no saving when the line is already on the cheapest allowed model with nothing to cache or batch", () => {
    const result = ok(simulateLine(line({ modelId: "small", quality: "cheapest" }), catalogue([BIG, MID, SMALL]), NONE));
    expect(result.baseline).toBeCloseTo(20, 6);
    expect(result.final).toBeCloseTo(20, 6);
    expect(result.outcomes.every((item) => item.status !== "applied")).toBe(true);
    expect(outcome(result, "model").note).toMatch(/No cheaper model/);
    expect(outcome(result, "caching").note).toMatch(/no repeated prefix/i);
    expect(outcome(result, "batch").note).toMatch(/none of your requests/i);
    expect(outcome(result, "routing").status).toBe("off");
    expect(outcome(result, "tokens").status).toBe("off");
  });

  it("switches model, routes simple requests one tier down, and trims tokens, measuring each in order", () => {
    // Big $450 → Mid $90 (saves $360). Routing 20% to Small ($20 for all traffic): 0.2 × ($90 − $20) = $14 → $76.
    // Trimming 10% of input: Mid input 0.8 × $40 = $32 and Small input 0.2 × $10 = $2, so 10% of $34 = $3.40 → $72.60.
    const result = ok(simulateLine(line(), catalogue(), { switchTo: "quality-setting", routedShare: 0.2, inputTrim: 0.1, outputTrim: 0 }));
    expect(result.baseline).toBeCloseTo(450, 6);
    expect(outcome(result, "model").saving).toBeCloseTo(360, 6);
    expect(outcome(result, "routing").saving).toBeCloseTo(14, 6);
    expect(outcome(result, "tokens").saving).toBeCloseTo(3.4, 6);
    expect(result.final).toBeCloseTo(72.6, 6);
    expect(result.switchTo?.id).toBe("mid");
    expect(result.routeTo?.id).toBe("small");
  });

  it("applies batch pricing only to the batchable share, on a model with a batch API", () => {
    // 20% of $450 at half price saves $45.
    const result = ok(simulateLine(line({ quality: "frontier", batchableShare: 0.2 }), catalogue(), NONE));
    const batch = outcome(result, "batch");
    expect(batch.status).toBe("applied");
    expect(batch.saving).toBeCloseTo(45, 6);
    expect(batch.eligibleRequests).toBe(2_000);
    expect(result.final).toBeCloseTo(405, 6);
  });

  it("does not batch on a model without a published batch API", () => {
    const result = ok(simulateLine(line({ modelId: "twin", quality: "frontier", batchableShare: 0.5 }), catalogue([TWIN, BIG]), NONE));
    expect(outcome(result, "batch").status).toBe("not-applicable");
    expect(outcome(result, "batch").note).toMatch(/no published batch/i);
  });

  it("checks caching eligibility: prefix share, minimum length, a published price, and current use", () => {
    const frontier = { quality: "frontier" as const };
    const short = ok(simulateLine(line({ ...frontier, repeatedPrefixShare: 0.5 }), catalogue(), NONE)); // 1,000 < 1,024 tokens
    expect(outcome(short, "caching").status).toBe("not-applicable");
    expect(outcome(short, "caching").note).toMatch(/1,024/);

    const noPrice = ok(simulateLine(line({ ...frontier, modelId: "twin", repeatedPrefixShare: 0.8 }), catalogue([TWIN, BIG]), NONE));
    expect(outcome(noPrice, "caching").note).toMatch(/no published caching price/i);

    const already = ok(simulateLine(line({ ...frontier, repeatedPrefixShare: 0.8, usesCaching: true }), catalogue(), NONE));
    expect(outcome(already, "caching").note).toMatch(/already/i);

    const eligible = ok(simulateLine(line({ ...frontier, repeatedPrefixShare: 0.6 }), catalogue(), NONE));
    const caching = outcome(eligible, "caching");
    expect(caching.status).toBe("applied");
    expect(caching.eligibleTokens).toBe(12_000_000); // 10,000 × 1,200
    expect(caching.saving).toBeGreaterThan(0);
  });

  it("leaves out a strategy that would raise the cost, and says so", () => {
    // 100 requests a month with a 5-minute cache: almost every request pays the 1.25× write price.
    const result = ok(simulateLine(line({ quality: "frontier", requestsPerMonth: 100, repeatedPrefixShare: 0.6 }), catalogue(), NONE));
    const caching = outcome(result, "caching");
    expect(caching.status).toBe("raises-cost");
    expect(caching.saving).toBe(0);
    expect(caching.wouldAdd).toBeGreaterThan(0);
    expect(result.final).toBeCloseTo(result.baseline, 9);
  });

  it("never counts overlapping savings twice", () => {
    const busy = line({ repeatedPrefixShare: 0.6, batchableShare: 0.5 });
    // A 10% trim keeps the repeated prefix at 1,080 tokens, above Mid's 1,024-token caching minimum.
    const assumptions: Assumptions = { switchTo: "quality-setting", routedShare: 0.3, inputTrim: 0.1, outputTrim: 0.1 };
    const result = ok(simulateLine(busy, catalogue(), assumptions));
    const applied = result.outcomes.filter((item) => item.status === "applied");
    expect(applied.length).toBeGreaterThanOrEqual(4);
    const sum = applied.reduce((total, item) => total + item.saving, 0);
    expect(sum).toBeCloseTo(result.baseline - result.final, 9);

    // The final price matches pricing the combined configuration directly.
    const direct = priceLine(
      { ...busy, inputTokens: busy.inputTokens * 0.9, outputTokens: busy.outputTokens * 0.9 },
      { portions: [{ model: MID, share: 0.7 }, { model: SMALL, share: 0.3 }], caching: true, batch: true },
    );
    expect(result.final).toBeCloseTo(direct, 9);

    // Adding up each strategy measured on its own would overstate the saving.
    const alone = (extra: Partial<Assumptions>, overrides = {}) => {
      const single = ok(simulateLine({ ...busy, ...overrides }, catalogue(), { ...NONE, ...extra }));
      return single.baseline - single.final;
    };
    const naive = alone({}) + alone({ routedShare: 0.3 }) + alone({ inputTrim: 0.1, outputTrim: 0.1 });
    expect(naive).toBeGreaterThan(sum);
  });

  it("only switches to a benchmark match when the assumptions ask for it", () => {
    const result = ok(simulateLine(line(), catalogue(), { ...NONE, switchTo: "benchmark-match" }));
    expect(outcome(result, "model").status).toBe("not-applicable");
    expect(outcome(result, "model").note).toMatch(/scores at least as well/);
  });

  it("passes refusals through for lines it cannot price", () => {
    expect(simulateLine(line({ modelId: "nope" }), catalogue(), NONE)).toEqual({ ok: false, reason: "unknown-model" });
  });
});

describe("scenarios", () => {
  it("define all three, with stated assumptions that grow from conservative to aggressive", () => {
    const { conservative, balanced, aggressive } = SCENARIOS;
    expect(conservative.assumptions.switchTo).toBe("benchmark-match");
    expect(conservative.assumptions.routedShare).toBe(0);
    expect(balanced.assumptions.routedShare).toBeLessThan(aggressive.assumptions.routedShare);
    expect(balanced.assumptions.inputTrim).toBeLessThanOrEqual(aggressive.assumptions.inputTrim);
  });

  it("calculate savings from the workload, larger as the assumptions loosen", () => {
    const busy = [line({ repeatedPrefixShare: 0.6, batchableShare: 0.5 })];
    const saving = (id: keyof typeof SCENARIOS) => simulateWorkload(busy, catalogue(), SCENARIOS[id].assumptions).monthlySaving;
    expect(saving("conservative")).toBeLessThan(saving("balanced"));
    expect(saving("balanced")).toBeLessThan(saving("aggressive"));
  });
});

describe("simulateWorkload", () => {
  it("adds lines up, with annual savings and the saving as a share of the current bill", () => {
    const lines = [line(), line({ id: "line-2", modelId: "small", quality: "cheapest" })];
    const result = simulateWorkload(lines, catalogue(), NONE);
    expect(result.baseline).toBeCloseTo(470, 6); // $450 + $20
    expect(result.final).toBeCloseTo(110, 6); // $90 + $20
    expect(result.monthlySaving).toBeCloseTo(360, 6);
    expect(result.annualSaving).toBeCloseTo(4_320, 6);
    expect(result.savingShare).toBeCloseTo(360 / 470, 9);
    expect(result.byStrategy.model).toBeCloseTo(360, 6);
    expect(result.byStrategy.caching).toBe(0);
    expect(result.lines).toHaveLength(2);
    expect(result.skipped).toEqual([]);
  });

  it("reports zero savings honestly", () => {
    const result = simulateWorkload([line({ modelId: "small", quality: "cheapest" })], catalogue([BIG, SMALL]), NONE);
    expect(result.monthlySaving).toBe(0);
    expect(result.savingShare).toBe(0);
  });

  it("skips lines it cannot price and says which", () => {
    const result = simulateWorkload([line(), line({ id: "bad", modelId: "nope" })], catalogue(), NONE);
    expect(result.skipped).toEqual([{ lineId: "bad", reason: "unknown-model" }]);
    expect(result.baseline).toBeCloseTo(450, 6);
  });
});

describe("paybackMonths", () => {
  it("divides a one-off cost by the monthly saving", () => {
    expect(paybackMonths(1_000, 250)).toBe(4);
  });
  it("has no payback without a saving", () => {
    expect(paybackMonths(1_000, 0)).toBeNull();
    expect(paybackMonths(1_000, -5)).toBeNull();
  });
  it("pays back at once when the change costs nothing", () => {
    expect(paybackMonths(0, 100)).toBe(0);
  });
});
