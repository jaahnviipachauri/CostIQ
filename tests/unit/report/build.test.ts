import { describe, expect, it } from "vitest";
import { currentCost } from "@/lib/engine/price";
import { SCENARIOS, simulateWorkload } from "@/lib/optimise/simulate";
import { buildReport } from "@/lib/report/build";
import { cleanName } from "@/lib/report/request";
import { publicReportSchema } from "@/lib/report/snapshot";
import { catalogue, reportRequest, workloadLine } from "./helpers";

const context = { id: "abcdefghijkmnp", createdAt: new Date("2026-12-18T10:00:00Z"), catalogVersion: "2026-12-16" };

function build(change = {}) {
  const result = buildReport(reportRequest(change), catalogue, context);
  if (!result.ok) throw new Error(result.reason);
  return result.report;
}

describe("buildReport", () => {
  it("computes every figure on the server from the catalogue", () => {
    const report = build();
    const line = workloadLine();
    const model = catalogue.models.find((item) => item.id === line.modelId)!;
    const cost = currentCost(line, model);
    const simulation = simulateWorkload([line], catalogue, SCENARIOS.balanced.assumptions);

    expect(report.totals.monthly).toBeCloseTo(cost.monthlyCost, 8);
    expect(report.totals.annual).toBeCloseTo(cost.monthlyCost * 12, 8);
    expect(report.totals.inputCost).toBeCloseTo(cost.inputCost, 8);
    expect(report.totals.outputCost).toBeCloseTo(cost.outputCost, 8);
    expect(report.totals.perRequest).toBeCloseTo(cost.costPerRequest, 12);
    expect(report.totals.optimisedMonthly).toBeCloseTo(simulation.final, 8);
    expect(report.totals.annualSaving).toBeCloseTo(simulation.annualSaving, 8);
    expect(publicReportSchema.safeParse(report).success).toBe(true);
  });

  it("includes all three scenarios with their own figures", () => {
    const report = build();
    expect(report.scenarios.map((item) => item.id)).toEqual(["conservative", "balanced", "aggressive"]);
    const conservative = simulateWorkload([workloadLine()], catalogue, SCENARIOS.conservative.assumptions);
    expect(report.scenarios[0].optimisedMonthly).toBeCloseTo(conservative.final, 8);
  });

  it("puts the current model first in each comparison and lists sources with dates", () => {
    const report = build();
    expect(report.lines[0].comparison[0]).toMatchObject({ current: true, provider: "Anthropic" });
    expect(report.sources.length).toBeGreaterThan(0);
    for (const source of report.sources) expect(source.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("leaves workload names out unless asked, and cleans them when included", () => {
    expect(build().lines[0].name).toBe("Workload 1");
    expect(JSON.stringify(build())).not.toContain("Acme");
    const named = build({ includeNames: true, names: { "line-1": "  Acme\u0000 support\n bot " } });
    expect(named.lines[0].name).toBe("Acme support bot");
  });

  it("never stores the browser's line IDs", () => {
    const report = build({ lines: [workloadLine({ id: "secret-internal-id-42" })], names: {} });
    expect(JSON.stringify(report)).not.toContain("secret-internal-id-42");
    expect(report.lines[0].ref).toBe("W1");
  });

  it("refuses a workload where nothing can be priced", () => {
    const tooLong = workloadLine({ inputTokens: 200_000, outputTokens: 1_000, modelId: "gpt-4o" });
    const result = buildReport(reportRequest({ lines: [tooLong] }), catalogue, context);
    expect(result).toEqual({ ok: false, reason: "nothing-priced" });
  });

  it("marks edited assumptions as a custom scenario", () => {
    const report = build({ scenario: "custom", assumptions: { ...SCENARIOS.balanced.assumptions, routedShare: 0.5 } });
    expect(report.scenario).toMatchObject({ id: "custom", label: "Custom" });
    expect(report.scenario.assumptions.routedShare).toBe(0.5);
  });
});

describe("cleanName", () => {
  it("strips control and invisible characters and caps the length", () => {
    expect(cleanName("a‮b​c")).toBe("a b c");
    expect(cleanName("x".repeat(100))).toHaveLength(60);
  });
});
