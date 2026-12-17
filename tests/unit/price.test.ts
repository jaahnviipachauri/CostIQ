import { describe, expect, it } from "vitest";
import { findModel, MODELS } from "@/lib/catalog/models";
import type { Model } from "@/lib/catalog/types";
import { cacheHitRate, canServe, costLine, currentCost, priceLine, type PriceConfig } from "@/lib/engine/price";
import { A, B, line, S } from "./fixtures";

const only = (model: Model): PriceConfig => ({ portions: [{ model, share: 1 }], caching: false, batch: false });
const cached = (model: Model): PriceConfig => ({ ...only(model), caching: true });
const batched = (model: Model): PriceConfig => ({ ...only(model), batch: true });
const split = (first: Model, firstShare: number, second: Model, secondShare: number): PriceConfig => ({
  portions: [
    { model: first, share: firstShare },
    { model: second, share: secondShare },
  ],
  caching: false,
  batch: false,
});

const base = line();
const heavyPrefix = line({ requestsPerMonth: 1_000_000, inputTokens: 4_000, outputTokens: 0, repeatedPrefixShare: 0.5 });
const sparse = { ...heavyPrefix, requestsPerMonth: 100 };
const shortPrefix = line({ inputTokens: 1_000, repeatedPrefixShare: 0.5 });

describe("priceLine", () => {
  it("prices one model at list price", () => {
    // 100M input tokens at $10 plus 50M output tokens at $30
    expect(priceLine(base, only(A))).toBeCloseTo(2_500);
  });

  it("prices each share of traffic on its own model", () => {
    expect(priceLine(base, split(A, 0.6, S, 0.4))).toBeCloseTo(1_510);
  });

  it("halves the price of the batchable share only", () => {
    expect(priceLine({ ...base, batchableShare: 0.4 }, batched(A))).toBeCloseTo(2_000);
  });

  it("charges cache reads for a prefix that repeats often", () => {
    expect(priceLine(heavyPrefix, only(A))).toBeCloseTo(40_000);
    expect(priceLine(heavyPrefix, cached(A))).toBeCloseTo(22_000, -1);
  });

  it("shows caching costing more when requests are too rare to hit the cache", () => {
    expect(priceLine(sparse, cached(A))).toBeGreaterThan(priceLine(sparse, only(A)));
  });

  it("ignores caching when the prefix is below the provider's minimum", () => {
    expect(priceLine(shortPrefix, cached(A))).toBe(priceLine(shortPrefix, only(A)));
  });

  it("ignores caching and batch on a model that offers neither", () => {
    const wanting = { ...heavyPrefix, batchableShare: 1 };
    expect(priceLine(wanting, { ...cached(B), batch: true })).toBe(priceLine(wanting, only(B)));
  });

  it("charges the long-context rate for the whole request above the band", () => {
    const banded: Model = { ...B, longContext: { aboveInputTokens: 200_000, inputPerM: 2, outputPerM: 6 } };
    const longInput = line({ requestsPerMonth: 1_000, inputTokens: 300_000, outputTokens: 0 });
    expect(priceLine(longInput, only(banded))).toBeCloseTo(600);
  });

  it("does not give batched requests cache prices when the two do not stack", () => {
    const both = { ...heavyPrefix, batchableShare: 0.5 };
    const config = { ...cached(A), batch: true };
    // Half the traffic is batched at half list price: 0.5 x 40,000 x 0.5 = 10,000.
    // The other half is cached: 500,000 requests x (2,000 x $1 + 2,000 x $10) / 1M = 11,000.
    expect(priceLine(both, config)).toBeCloseTo(21_000, -1);
  });
});

describe("cacheHitRate", () => {
  it("rises towards 1 as requests arrive faster than the cache expires", () => {
    expect(cacheHitRate(0, 5)).toBe(0);
    expect(cacheHitRate(8_640, 5)).toBeCloseTo(1 - Math.exp(-1));
    expect(cacheHitRate(10_000_000, 5)).toBeCloseTo(1);
  });
});

describe("canServe", () => {
  it("rejects a request larger than the model's context window", () => {
    const small: Model = { ...S, contextTokens: 8_000 };
    expect(canServe(line({ inputTokens: 7_500, outputTokens: 600 }), small)).toBe(false);
    expect(canServe(line({ inputTokens: 7_400, outputTokens: 600 }), small)).toBe(true);
  });
});

describe("currentCost", () => {
  const listModel: Model = { ...B, inputPerM: 1, outputPerM: 5 };
  const example = line({ requestsPerMonth: 50_000, inputTokens: 1_500, outputTokens: 400 });

  it("breaks the brief's example into tokens, input, output, month, year and request", () => {
    const cost = currentCost(example, listModel);
    expect(cost.monthlyInputTokens).toBe(75_000_000);
    expect(cost.monthlyOutputTokens).toBe(20_000_000);
    expect(cost.inputCost).toBeCloseTo(75);
    expect(cost.outputCost).toBeCloseTo(100);
    expect(cost.monthlyCost).toBeCloseTo(175);
    expect(cost.annualCost).toBeCloseTo(2_100);
    expect(cost.costPerRequest).toBeCloseTo(0.0035);
  });

  it("uses a real catalogue price from another provider", () => {
    const sonnet = findModel("claude-sonnet-5-5")!;
    const cost = currentCost(example, sonnet);
    // 75M input tokens at $2 plus 20M output tokens at $10
    expect(cost.monthlyCost).toBeCloseTo(75 * 2 + 20 * 10);
    expect(cost.annualCost).toBeCloseTo(cost.monthlyCost * 12);
  });

  it("costs nothing for output when no output tokens are produced", () => {
    const cost = currentCost({ ...example, outputTokens: 0 }, listModel);
    expect(cost.outputCost).toBe(0);
    expect(cost.monthlyCost).toBeCloseTo(75);
  });

  it("stays exact at a billion requests a month", () => {
    const cost = currentCost(line({ requestsPerMonth: 1_000_000_000, inputTokens: 1_000, outputTokens: 100 }), listModel);
    expect(cost.monthlyInputTokens).toBe(1e12);
    expect(cost.monthlyCost).toBeCloseTo(1_000_000 + 500_000);
  });

  it("includes caching and batch only when the line says they are already used", () => {
    const usage = { ...heavyPrefix, batchableShare: 0.5 };
    expect(currentCost(usage, A).monthlyCost).toBeCloseTo(40_000);
    expect(currentCost({ ...usage, usesCaching: true, usesBatch: true }, A).monthlyCost).toBeCloseTo(21_000, -1);
  });

  it("splits input and output so the parts add up to the total", () => {
    const cost = currentCost({ ...heavyPrefix, outputTokens: 300, usesCaching: true }, A);
    expect(cost.inputCost + cost.outputCost + cost.storageCost).toBeCloseTo(cost.monthlyCost, 9);
  });
});

describe("costLine", () => {
  it("refuses a model the catalogue does not price", () => {
    expect(costLine(line({ modelId: "made-up-model" }), MODELS)).toEqual({ ok: false, reason: "unknown-model" });
  });

  it("refuses a request too large for the model", () => {
    expect(costLine(line({ modelId: "claude-haiku-5-5", inputTokens: 1_000_000, outputTokens: 1_000 }), MODELS)).toEqual({
      ok: false,
      reason: "too-long",
    });
  });

  it("prices a known model", () => {
    const result = costLine(line({ modelId: "gpt-6.1-terra", requestsPerMonth: 50_000, inputTokens: 1_500, outputTokens: 400 }), MODELS);
    expect(result.ok && result.cost.monthlyCost).toBeCloseTo(175);
  });
});
