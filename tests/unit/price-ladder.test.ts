import { describe, expect, it } from "vitest";
import { listCost, priceLadder, type LadderModel } from "@/lib/engine/list-price";

const usage = { requestsPerMonth: 200_000, inputTokens: 600, outputTokens: 20 };

const model = (change: Partial<LadderModel>): LadderModel => ({
  id: "big",
  name: "Big",
  provider: "Acme",
  inputPerM: 8,
  outputPerM: 40,
  contextTokens: 1_000_000,
  placement: { tier: 1, recommendable: true },
  ...change,
});

describe("listCost", () => {
  it("multiplies requests by input and output prices", () => {
    // 120M input tokens at $8 plus 4M output tokens at $40
    expect(listCost(model({}), usage)).toBeCloseTo(1_120);
  });

  it("charges the higher rate for the whole request above the long-context limit", () => {
    const banded = model({
      inputPerM: 1,
      outputPerM: 3,
      longContext: { aboveInputTokens: 200_000, inputPerM: 2, outputPerM: 6 },
    });
    const long = { requestsPerMonth: 1_000, inputTokens: 300_000, outputTokens: 1_000 };
    expect(listCost(banded, long)).toBeCloseTo(606);
    expect(listCost(banded, { ...long, inputTokens: 200_000 })).toBeCloseTo(203);
  });
});

describe("priceLadder", () => {
  const cheap = model({ id: "cheap", name: "Cheap", inputPerM: 0.1, outputPerM: 0.5, placement: { tier: 2, recommendable: true } });
  const basic = model({ id: "basic", name: "Basic", inputPerM: 0.05, outputPerM: 0.05, placement: { tier: 3, recommendable: true } });

  it("sorts from most to least expensive", () => {
    expect(priceLadder([basic, model({}), cheap], usage).map((row) => row.id)).toEqual(["big", "cheap", "basic"]);
  });

  it("marks the cheapest frontier or capable model, not the cheapest overall", () => {
    const picked = priceLadder([basic, model({}), cheap], usage).filter((row) => row.isCheapestCapable);
    expect(picked.map((row) => row.id)).toEqual(["cheap"]);
  });

  it("marks every model that ties for the lowest capable price", () => {
    const twin = { ...cheap, id: "twin" };
    const picked = priceLadder([model({}), cheap, twin], usage).filter((row) => row.isCheapestCapable);
    expect(picked).toHaveLength(2);
  });

  it("leaves out models that should not be recommended or cannot hold the request", () => {
    const retired = model({ id: "retired", placement: { tier: 1, recommendable: false } });
    const tiny = model({ id: "tiny", contextTokens: 610 });
    expect(priceLadder([retired, tiny, cheap], usage).map((row) => row.id)).toEqual(["cheap"]);
  });
});
