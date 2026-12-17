import { formatWhole } from "@/lib/format";
import { QUALITY_NAMES, TASK_NAMES } from "@/lib/workload/limits";
import type { WorkloadLine } from "@/lib/workload/schema";
import { compareModels, type ComparisonRow } from "./compare";
import type { Benchmark, CandidateModel, OptimiseCatalogue } from "./types";

/**
 * How far the published evidence goes. Neither level means the model will match yours on your prompts:
 * - benchmark-match: it scores at least as well as your current model on the task's benchmark
 * - provisional: it scores lower, or your current model has no score to compare against
 */
export type Confidence = "benchmark-match" | "provisional";

export interface Recommendation {
  model: ComparisonRow["model"];
  tier: 1 | 2 | 3;
  monthlyCost: number;
  monthlySaving: number;
  annualSaving: number;
  savingShare: number;
  why: string;
  tradeOffs: string[];
  confidence: Confidence;
  /** Always true: a public benchmark is not your traffic. Try it on a sample of real prompts first. */
  needsTesting: true;
  evidence: string;
  sourceUrl: string;
}

export type RecommendResult =
  | {
      ok: true;
      current: ComparisonRow;
      recommendations: Recommendation[];
      reasonForNone?: string;
    }
  | { ok: false; reason: "unknown-model" | "no-price" | "too-long" };

const TIER_NAMES = { 1: "Frontier", 2: "Capable", 3: "Basic" } as const;
const MAX_RECOMMENDATIONS = 3;
/** Savings below half a cent a month are rounding, not savings. */
const MIN_SAVING = 0.005;

export function formatScore(score: number, benchmark: Benchmark): string {
  return benchmark.unit === "index"
    ? String(score)
    : `${(score * 100).toFixed(1)}%`;
}

function tradeOffsFor(
  line: WorkloadLine,
  candidate: CandidateModel,
  current: CandidateModel,
  row: ComparisonRow,
  currentScore: number | undefined,
  benchmark: Benchmark,
): string[] {
  const notes: string[] = [];
  const score = row.placement?.score;
  if (currentScore === undefined) {
    notes.push(
      `${current.name} has no ${benchmark.name} result, so there is nothing to compare this score against.`,
    );
  } else if (score !== undefined && score < currentScore) {
    notes.push(
      `Scores ${formatScore(score, benchmark)} on ${benchmark.name}, below ${current.name}'s ${formatScore(currentScore, benchmark)}.`,
    );
  }
  if (candidate.provider !== current.provider) {
    notes.push(
      `Different provider (${candidate.provider}): a new API key, SDK calls and data terms.`,
    );
  }
  if (candidate.contextTokens < current.contextTokens) {
    notes.push(
      `Smaller context window: ${formatWhole(candidate.contextTokens)} tokens against ${formatWhole(current.contextTokens)}.`,
    );
  }
  if (line.usesCaching && line.repeatedPrefixShare > 0 && !candidate.cache) {
    notes.push(
      "No published prompt caching price, so your repeated prefix is billed at the full input price.",
    );
  }
  if (line.usesBatch && line.batchableShare > 0 && !candidate.batch) {
    notes.push(
      "No batch API, so requests you batch today are billed at the full price.",
    );
  }
  return notes;
}

/**
 * Suggests up to three cheaper models for one workload line. A model qualifies only if it has published
 * benchmark evidence for the line's task, sits in a tier the line's quality setting allows, fits the request,
 * is not being shut down, and costs less. Among those, the cheapest come first.
 */
export function recommend(
  line: WorkloadLine,
  catalogue: OptimiseCatalogue,
): RecommendResult {
  const comparison = compareModels(line, catalogue);
  if (!comparison.ok) return comparison;

  const benchmark = catalogue.benchmarks[line.task];
  const currentModel = catalogue.models.find(
    (model) => model.id === line.modelId,
  )!;
  const currentScore = catalogue.placements[line.task][line.modelId]?.score;
  const currentUsable =
    catalogue.placements[line.task][line.modelId]?.recommendable === true;

  const recommendations = comparison.rows
    .filter(
      (row) =>
        row.suitability === "fits-quality" &&
        row.monthlySaving >= MIN_SAVING &&
        row.placement,
    )
    .slice(0, MAX_RECOMMENDATIONS)
    .map((row): Recommendation => {
      const placement = row.placement!;
      const candidate = catalogue.models.find(
        (model) => model.id === row.model.id,
      )!;
      const match =
        currentUsable &&
        currentScore !== undefined &&
        placement.score !== undefined &&
        placement.score >= currentScore;
      return {
        model: row.model,
        tier: placement.tier,
        monthlyCost: row.monthlyCost,
        monthlySaving: row.monthlySaving,
        annualSaving: row.monthlySaving * 12,
        savingShare: row.savingShare,
        why: `${TIER_NAMES[placement.tier]} for ${TASK_NAMES[line.task].toLowerCase()} on ${benchmark.name}, inside your "${QUALITY_NAMES[line.quality]}" setting, and ${Math.round(row.savingShare * 100)}% cheaper than ${currentModel.name} at your volumes.`,
        tradeOffs: tradeOffsFor(
          line,
          candidate,
          currentModel,
          row,
          currentUsable ? currentScore : undefined,
          benchmark,
        ),
        confidence: match ? "benchmark-match" : "provisional",
        needsTesting: true,
        evidence: placement.evidence,
        sourceUrl: placement.sourceUrl,
      };
    });

  const reasonForNone =
    recommendations.length === 0
      ? `No cheaper model has published ${benchmark.name} evidence in the tiers "${QUALITY_NAMES[line.quality]}" allows. ${currentModel.name} is already the best price we can back with evidence.`
      : undefined;
  return {
    ok: true,
    current: comparison.current,
    recommendations,
    ...(reasonForNone ? { reasonForNone } : {}),
  };
}
