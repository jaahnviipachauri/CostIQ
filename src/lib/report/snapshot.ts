import { z } from "zod";
import { STRATEGIES } from "@/lib/optimise/simulate";

/**
 * The public report: a frozen snapshot of one analysis, holding only what the shared page shows.
 * Every figure is computed on the server when the report is made and never recomputed, so a report
 * keeps saying what it said even after prices or recommendations change.
 *
 * It never holds a plain-English description, an email address, a name, an IP address or a database row.
 */
export const REPORT_VERSION = 1;

const money = z.number().finite();
const share = z.number().finite();
const text = (max: number) => z.string().max(max);

const assumptionsSchema = z.strictObject({
  switchTo: z.enum(["benchmark-match", "quality-setting"]),
  routedShare: z.number().min(0).max(1),
  inputTrim: z.number().min(0).max(1),
  outputTrim: z.number().min(0).max(1),
});

const modelRefSchema = z.strictObject({ provider: text(60), name: text(80) });

const comparisonRowSchema = z.strictObject({
  provider: text(60),
  name: text(80),
  current: z.boolean(),
  monthlyCost: money,
  annualCost: money,
  monthlySaving: money,
  savingShare: share,
  suitability: text(160),
  confidence: z.enum(["current", "benchmark-match", "provisional"]),
});

const outcomeSchema = z.strictObject({
  strategy: z.enum(STRATEGIES),
  status: z.enum(["applied", "raises-cost", "not-applicable", "off"]),
  saving: money,
  note: text(400),
});

const lineSchema = z.strictObject({
  ref: text(8),
  name: text(60),
  provider: text(60),
  model: text(80),
  task: text(60),
  quality: text(60),
  requestsPerMonth: z.number().int().nonnegative(),
  inputTokens: z.number().int().nonnegative(),
  outputTokens: z.number().int().nonnegative(),
  usesCaching: z.boolean(),
  usesBatch: z.boolean(),
  cost: z.strictObject({
    inputCost: money,
    outputCost: money,
    storageCost: money,
    monthly: money,
    annual: money,
    perRequest: money,
  }),
  optimisedMonthly: money,
  switchTo: modelRefSchema.optional(),
  routeTo: modelRefSchema.optional(),
  comparison: z.array(comparisonRowSchema).max(4),
  outcomes: z.array(outcomeSchema).max(STRATEGIES.length),
});

const scenarioSummarySchema = z.strictObject({
  id: z.enum(["conservative", "balanced", "aggressive"]),
  label: text(40),
  summary: text(400),
  optimisedMonthly: money,
  optimisedAnnual: money,
  monthlySaving: money,
  annualSaving: money,
  savingShare: share,
});

const strategySchema = z.strictObject({
  id: z.enum(STRATEGIES),
  title: text(80),
  description: text(400),
  difficulty: text(200),
  evidence: text(80),
  basis: text(300),
  monthlySaving: money,
  annualSaving: money,
  linesApplied: z.number().int().nonnegative(),
  notes: z.array(text(400)).max(10),
});

const sourceSchema = z.strictObject({ label: text(160), url: z.url().max(400), checkedOn: text(10) });

export const publicReportSchema = z.strictObject({
  version: z.literal(REPORT_VERSION),
  id: text(32),
  createdAt: z.iso.datetime(),
  catalogVersion: text(10),
  workloadName: text(120),
  currentModel: text(160),
  scenario: z.strictObject({
    id: z.enum(["conservative", "balanced", "aggressive", "custom"]),
    label: text(40),
    assumptions: assumptionsSchema,
  }),
  totals: z.strictObject({
    requestsPerMonth: z.number().int().nonnegative(),
    inputCost: money,
    outputCost: money,
    storageCost: money,
    monthly: money,
    annual: money,
    perRequest: money,
    optimisedMonthly: money,
    optimisedAnnual: money,
    monthlySaving: money,
    annualSaving: money,
    savingShare: share,
  }),
  lines: z.array(lineSchema).min(1).max(10),
  skippedLines: z.number().int().nonnegative(),
  strategies: z.array(strategySchema).max(STRATEGIES.length),
  scenarios: z.array(scenarioSummarySchema).length(3),
  benchmarks: z.array(z.strictObject({ task: text(60), name: text(120), url: z.url().max(400) })).max(6),
  sources: z.array(sourceSchema).max(60),
  capacityNote: text(400),
  recommendations: z.array(text(400)).max(6),
});

export type PublicReport = z.infer<typeof publicReportSchema>;
export type ReportLine = PublicReport["lines"][number];
