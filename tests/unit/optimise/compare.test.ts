import { describe, expect, it } from "vitest";
import { MODELS } from "@/lib/catalog/models";
import { compareModels } from "@/lib/optimise/compare";
import { catalogueFromCatalog } from "@/lib/optimise/catalogue";
import { BIG, MID, SMALL, TWIN, catalogue, line } from "./fixtures";

const ok = (result: ReturnType<typeof compareModels>) => {
  if (!result.ok) throw new Error(`comparison failed: ${result.reason}`);
  return result;
};

describe("compareModels", () => {
  it("prices the current model and a candidate with different input and output prices", () => {
    const { current, rows } = ok(compareModels(line(), catalogue()));
    expect(current.monthlyInputCost).toBeCloseTo(200, 6);
    expect(current.monthlyOutputCost).toBeCloseTo(250, 6);
    expect(current.monthlyCost).toBeCloseTo(450, 6);
    expect(current.annualCost).toBeCloseTo(5_400, 6);
    expect(current.costPerRequest).toBeCloseTo(0.045, 9);
    expect(current.suitability).toBe("current");

    // Mid: 20M × $2 + 5M × $10 = $40 + $50 = $90, which saves $360 (80%).
    const mid = rows.find((row) => row.model.id === "mid")!;
    expect(mid.monthlyInputCost).toBeCloseTo(40, 6);
    expect(mid.monthlyOutputCost).toBeCloseTo(50, 6);
    expect(mid.monthlyCost).toBeCloseTo(90, 6);
    expect(mid.difference).toBeCloseTo(-360, 6);
    expect(mid.monthlySaving).toBeCloseTo(360, 6);
    expect(mid.savingShare).toBeCloseTo(0.8, 9);
    expect(mid.model.provider).toBe("Bolt");
  });

  it("shows zero saving for a model at an identical price", () => {
    const twin = ok(compareModels(line(), catalogue())).rows.find((row) => row.model.id === "twin")!;
    expect(twin.monthlyCost).toBeCloseTo(450, 6);
    expect(twin.monthlySaving).toBeCloseTo(0, 9);
    expect(twin.savingShare).toBeCloseTo(0, 9);
  });

  it("reports negative savings when every candidate costs more than the current model", () => {
    const { current, rows } = ok(compareModels(line({ modelId: "small" }), catalogue([BIG, MID, SMALL])));
    expect(current.monthlyCost).toBeCloseTo(20, 6); // 20M × $0.50 + 5M × $2
    expect(rows.every((row) => row.monthlySaving < 0)).toBe(true);
  });

  it("labels each candidate by suitability and lists the ones that fit the quality setting first, cheapest first", () => {
    const { rows } = ok(compareModels(line(), catalogue()));
    const label = Object.fromEntries(rows.map((row) => [row.model.id, row.suitability]));
    expect(label).toEqual({
      mid: "fits-quality",
      twin: "fits-quality",
      small: "below-quality",
      mystery: "not-recommended",
      old: "not-recommended",
      tiny: "too-long",
    });
    expect(rows.map((row) => row.model.id).slice(0, 2)).toEqual(["mid", "twin"]);
  });

  it("leaves out candidates with missing or invalid prices instead of guessing them", () => {
    const broken = { ...MID, id: "broken", name: "Broken", inputPerM: Number.NaN };
    const result = ok(compareModels(line(), catalogue([BIG, broken, SMALL])));
    expect(result.rows.map((row) => row.model.id)).toEqual(["small"]);
    expect(result.unpriced).toEqual(["Broken"]);
  });

  it("refuses to compare when the current model is unknown, unpriced or cannot hold the request", () => {
    expect(compareModels(line({ modelId: "nope" }), catalogue())).toEqual({ ok: false, reason: "unknown-model" });
    const unpriced = { ...BIG, outputPerM: -1 };
    expect(compareModels(line(), catalogue([unpriced, MID]))).toEqual({ ok: false, reason: "no-price" });
    expect(compareModels(line({ modelId: "small", inputTokens: 40_000 }), catalogue())).toEqual({ ok: false, reason: "too-long" });
  });

  it("keeps the caching and batch the line already uses when pricing a candidate", () => {
    const withBatch = line({ usesBatch: true, batchableShare: 1 });
    const { current, rows } = ok(compareModels(withBatch, catalogue([BIG, MID, TWIN])));
    expect(current.monthlyCost).toBeCloseTo(225, 6); // half price on Big
    expect(rows.find((row) => row.model.id === "mid")!.monthlyCost).toBeCloseTo(45, 6);
    expect(rows.find((row) => row.model.id === "twin")!.monthlyCost).toBeCloseTo(450, 6); // Twin has no batch API
  });

  it("compares real models from two providers in the catalogue", () => {
    const real = catalogueFromCatalog();
    const result = ok(compareModels(line({ modelId: "claude-opus-5-5" }), real));
    const opus = MODELS.find((model) => model.id === "claude-opus-5-5")!;
    const sol = MODELS.find((model) => model.id === "gpt-6.2-sol")!;
    expect(result.current.monthlyCost).toBeCloseTo((20 * opus.inputPerM + 5 * opus.outputPerM), 6);
    const row = result.rows.find((candidate) => candidate.model.id === "gpt-6.2-sol")!;
    expect(row.model.provider).toBe("OpenAI");
    expect(row.monthlyCost).toBeCloseTo(20 * sol.inputPerM + 5 * sol.outputPerM, 6);
  });
});
