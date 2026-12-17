import { describe, expect, it } from "vitest";
import { catalogueFromCatalog } from "@/lib/optimise/catalogue";
import { compareModels } from "@/lib/optimise/compare";
import { recommend } from "@/lib/optimise/recommend";
import { BIG, MID, SMALL, TWIN, catalogue, line } from "./fixtures";

const ok = (result: ReturnType<typeof recommend>) => {
  if (!result.ok) throw new Error(`recommend failed: ${result.reason}`);
  return result;
};

describe("recommend", () => {
  it("only suggests models inside the quality setting, cheapest first, never just the cheapest overall", () => {
    // Good enough allows tiers 1 and 2: Mid qualifies; Small is cheaper but tier 3; Mystery is cheapest but unscored.
    const { recommendations } = ok(recommend(line({ quality: "good-enough" }), catalogue()));
    expect(recommendations.map((item) => item.model.id)).toEqual(["mid"]);

    const cheapest = ok(recommend(line({ quality: "cheapest" }), catalogue())).recommendations;
    expect(cheapest.map((item) => item.model.id)).toEqual(["small", "mid"]);
  });

  it("recommends nothing cheaper when the quality setting rules every cheaper model out", () => {
    const result = ok(recommend(line({ quality: "frontier" }), catalogue()));
    expect(result.recommendations).toEqual([]);
    expect(result.reasonForNone).toMatch(/No cheaper model/);
  });

  it("gives savings in money and as a share", () => {
    const [mid] = ok(recommend(line(), catalogue())).recommendations;
    expect(mid!.monthlyCost).toBeCloseTo(90, 6);
    expect(mid!.monthlySaving).toBeCloseTo(360, 6);
    expect(mid!.annualSaving).toBeCloseTo(4_320, 6);
    expect(mid!.savingShare).toBeCloseTo(0.8, 9);
  });

  it("marks a lower-scoring model provisional and says what it gives up", () => {
    const [mid] = ok(recommend(line(), catalogue())).recommendations;
    expect(mid!.confidence).toBe("provisional");
    expect(mid!.needsTesting).toBe(true);
    expect(mid!.tradeOffs.join(" ")).toMatch(/30.*below.*Big.*50/);
    expect(mid!.tradeOffs.join(" ")).toMatch(/Different provider/);
    expect(mid!.tradeOffs.join(" ")).toMatch(/Smaller context window/);
    expect(mid!.why).toMatch(/Good enough/i);
  });

  it("calls a model that scores at least as well a benchmark match, but still asks for testing", () => {
    const cheaperTwin = { ...TWIN, inputPerM: 5, outputPerM: 25 };
    const [twin] = ok(recommend(line({ quality: "frontier" }), catalogue([BIG, MID, cheaperTwin]))).recommendations;
    expect(twin!.model.id).toBe("twin");
    expect(twin!.confidence).toBe("benchmark-match");
    expect(twin!.needsTesting).toBe(true);
  });

  it("treats every suggestion as provisional when the current model has no benchmark result", () => {
    const result = ok(recommend(line({ modelId: "mystery", quality: "cheapest" }), catalogue([{ ...BIG, id: "mystery", name: "Mystery" }, MID, SMALL])));
    expect(result.recommendations.length).toBeGreaterThan(0);
    for (const item of result.recommendations) {
      expect(item.confidence).toBe("provisional");
      expect(item.tradeOffs.join(" ")).toMatch(/no Test bench result/);
    }
  });

  it("warns when a candidate lacks caching or batch the line already relies on", () => {
    const relies = line({ quality: "cheapest", usesCaching: true, repeatedPrefixShare: 0.6, usesBatch: true, batchableShare: 0.5 });
    const small = ok(recommend(relies, catalogue())).recommendations.find((item) => item.model.id === "small")!;
    expect(small.tradeOffs.join(" ")).toMatch(/caching/);
    expect(small.tradeOffs.join(" ")).toMatch(/batch/);
  });

  it("uses the task's own benchmark, so the same model can qualify for one task and not another", () => {
    // Gemini 3.5 Flash-Lite completes 1% of Terminal-Bench tasks (below the code floor) but clears the chat floor.
    const real = catalogueFromCatalog();
    const flashLite = (task: "code" | "chat") => {
      const result = compareModels(line({ modelId: "gpt-6.3-astra", task, quality: "cheapest" }), real);
      if (!result.ok) throw new Error(result.reason);
      return result.rows.find((row) => row.model.id === "gemini-3.5-flash-lite")!.suitability;
    };
    expect(flashLite("code")).toBe("not-recommended");
    expect(flashLite("chat")).toBe("fits-quality");
    const forCode = ok(recommend(line({ modelId: "gpt-6.3-astra", task: "code", quality: "cheapest" }), real)).recommendations;
    expect(forCode.map((item) => item.model.id)).not.toContain("gemini-3.5-flash-lite");
    for (const item of forCode) expect(item.evidence).toMatch(/Terminal-Bench/);
  });

  it("returns at most three suggestions", () => {
    const real = catalogueFromCatalog();
    const result = ok(recommend(line({ modelId: "claude-fable-5-2", quality: "cheapest" }), real));
    expect(result.recommendations.length).toBeLessThanOrEqual(3);
  });
});
