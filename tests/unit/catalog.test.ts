import { describe, expect, it } from "vitest";
import { MODELS } from "@/lib/catalog/models";
import { TIERS } from "@/lib/catalog/tiers";
import { TASK_TYPES } from "@/lib/workload/limits";

describe("model catalogue", () => {
  it("uses each model ID once", () => {
    expect(new Set(MODELS.map((m) => m.id)).size).toBe(MODELS.length);
  });

  it("covers the required providers", () => {
    const providers = new Set(MODELS.map((m) => m.provider));
    for (const name of ["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Together AI", "Groq"]) {
      expect(providers).toContain(name);
    }
  });

  it.each(MODELS.map((m) => [m.id, m] as const))("%s has positive prices and dated official sources", (_id, model) => {
    expect(model.inputPerM).toBeGreaterThan(0);
    expect(model.outputPerM).toBeGreaterThan(0);
    for (const source of [model.source, model.cache?.source, model.batch?.source]) {
      if (!source) continue;
      expect(source.url).toMatch(/^https:\/\//);
      expect(source.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("never prices a cache read above normal input", () => {
    for (const model of MODELS) {
      if (model.cache) expect(model.cache.readPerM).toBeLessThan(model.inputPerM);
    }
  });
});

describe("quality tiers", () => {
  it.each(TASK_TYPES)("places every model for %s, with evidence", (task) => {
    for (const model of MODELS) {
      const placement = TIERS[task][model.id];
      expect(placement, model.id).toBeDefined();
      expect(placement?.sourceUrl).toMatch(/^https:\/\//);
      expect(placement?.evidence.length).toBeGreaterThan(0);
    }
  });

  it("never recommends a model with an announced shutdown", () => {
    const retiring = MODELS.filter((m) => m.retiresOn);
    expect(retiring.length).toBeGreaterThan(0);
    for (const model of retiring) {
      for (const task of TASK_TYPES) expect(TIERS[task][model.id]?.recommendable).toBe(false);
    }
  });

  it("caps models measured only at maximum reasoning at tier 2", () => {
    expect(TIERS.agentic["deepseek-flash"]).toMatchObject({ tier: 2, judgment: expect.stringContaining("maximum") });
  });

  it("does not recommend a model that scored zero on the task", () => {
    expect(TIERS.code["mistral-small-4"]?.recommendable).toBe(false);
  });
});
