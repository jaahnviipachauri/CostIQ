import { describe, expect, it } from "vitest";
import { ALL_LEVERS, auditSample, LEVERS, SCENARIOS, type LeverState } from "@/lib/sample-audit";
import { code128Bars, code128Values } from "@/lib/barcode/code128";

const none: LeverState = { model: false, routing: false, caching: false, batch: false };

describe("sample audit", () => {
  it("applies levers in a fixed order: model, routing, caching, batch", () => {
    expect(LEVERS.map((lever) => lever.id)).toEqual(["model", "routing", "caching", "batch"]);
  });

  for (const scenario of SCENARIOS) {
    it(`${scenario.label}: savings add up to the difference, so nothing is counted twice`, () => {
      const audit = auditSample(scenario, ALL_LEVERS);
      const total = audit.steps.reduce((sum, step) => sum + step.saving, 0);
      expect(total).toBeCloseTo(audit.baseline - audit.final, 9);
      expect(audit.steps).toHaveLength(4);
      for (const step of audit.steps) expect(step.saving).toBeGreaterThanOrEqual(0);
      expect(audit.final).toBeLessThan(audit.baseline);
    });

    it(`${scenario.label}: with every lever off the bill is the baseline`, () => {
      const audit = auditSample(scenario, none);
      expect(audit.final).toBe(audit.baseline);
      expect(audit.steps).toHaveLength(0);
    });
  }

  it("prices the support sample's baseline with the catalogue: 75M input at $8 plus 20M output at $40", () => {
    expect(auditSample(SCENARIOS[0], none).baseline).toBeCloseTo(600 + 800, 6);
  });

  it("skipping a lever passes its turn to the next one", () => {
    const audit = auditSample(SCENARIOS[0], { ...none, caching: true });
    expect(audit.steps.map((step) => step.lever)).toEqual(["caching"]);
    expect(audit.steps[0].before).toBe(audit.baseline);
  });
});

describe("Code 128", () => {
  it("adds the start code, the modulo-103 checksum and the stop code", () => {
    // Start B is 104. "A" is value 33. (104 + 1 × 33) mod 103 = 34.
    expect(code128Values("A")).toEqual([104, 33, 34, 106]);
  });

  it("draws 11 modules per symbol and 13 for the stop code", () => {
    const { modules } = code128Bars("CIQ-2026-84F2");
    expect(modules).toBe(11 * (13 + 2) + 13);
  });

  it("refuses characters outside printable ASCII", () => {
    expect(() => code128Values("café")).toThrow();
  });
});

describe("sample table for the landing page", () => {
  it("prices all 16 lever combinations for each sample, matching the engine", async () => {
    const { buildSampleTable, leverKey } = await import("@/lib/sample-table");
    const table = buildSampleTable();
    expect(table).toHaveLength(SCENARIOS.length);
    for (const [index, view] of table.entries()) {
      expect(Object.keys(view.audits)).toHaveLength(16);
      expect(view.audits[leverKey(ALL_LEVERS)]).toEqual(auditSample(SCENARIOS[index], ALL_LEVERS));
      expect(view.baselineInput + view.baselineOutput).toBeCloseTo(view.audits["0000"].baseline, 9);
    }
  });
});
