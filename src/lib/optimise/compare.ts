import type { Tier } from "@/lib/catalog/types";
import { canServe, currentCost } from "@/lib/engine/price";
import type { Quality } from "@/lib/workload/limits";
import type { WorkloadLine } from "@/lib/workload/schema";
import type { CandidateModel, OptimiseCatalogue, Placement } from "./types";

/**
 * How a candidate relates to the line's needs, best first.
 * - fits-quality: has published evidence and sits in a tier the quality setting allows
 * - below-quality: has evidence, but in a lower tier than the setting allows
 * - not-recommended: no usable benchmark result, below the floor, or being shut down
 * - too-long: one request does not fit in its context window
 */
export type Suitability =
  "current" | "fits-quality" | "below-quality" | "not-recommended" | "too-long";

const SUITABILITY_ORDER: Record<Suitability, number> = {
  current: 0,
  "fits-quality": 1,
  "below-quality": 2,
  "not-recommended": 3,
  "too-long": 4,
};

/** The tiers each quality setting allows, as MODEL_TIERS.md defines them. */
export const ALLOWED_TIERS: Record<Quality, readonly Tier[]> = {
  frontier: [1],
  "good-enough": [1, 2],
  cheapest: [1, 2, 3],
};

export interface ComparisonRow {
  model: Pick<CandidateModel, "id" | "name" | "provider">;
  inputPerM: number;
  outputPerM: number;
  monthlyInputCost: number;
  monthlyOutputCost: number;
  storageCost: number;
  monthlyCost: number;
  annualCost: number;
  costPerRequest: number;
  /** Candidate minus current: negative means cheaper. */
  difference: number;
  /** Current minus candidate: positive means cheaper. */
  monthlySaving: number;
  /** Monthly saving as a share of the current monthly cost. */
  savingShare: number;
  suitability: Suitability;
  placement?: Placement;
}

export type Comparison =
  | {
      ok: true;
      current: ComparisonRow;
      rows: ComparisonRow[];
      unpriced: string[];
    }
  | { ok: false; reason: "unknown-model" | "no-price" | "too-long" };

/** A price the engine can use: a finite, non-negative number. */
export function isPriced(
  model: Pick<CandidateModel, "inputPerM" | "outputPerM">,
): boolean {
  return [model.inputPerM, model.outputPerM].every(
    (price) => Number.isFinite(price) && price >= 0,
  );
}

function suitabilityOf(
  line: WorkloadLine,
  model: CandidateModel,
  placement: Placement | undefined,
): Exclude<Suitability, "current"> {
  if (!canServe(line, model)) return "too-long";
  if (!placement?.recommendable || model.retiresOn) return "not-recommended";
  return ALLOWED_TIERS[line.quality].includes(placement.tier)
    ? "fits-quality"
    : "below-quality";
}

/**
 * Prices the line on every model in the catalogue with the cost engine, keeping the caching and batch the line
 * already uses, and compares each with the current model. Candidates are ordered by suitability, then by cost.
 */
export function compareModels(
  line: WorkloadLine,
  catalogue: OptimiseCatalogue,
): Comparison {
  const currentModel = catalogue.models.find(
    (model) => model.id === line.modelId,
  );
  if (!currentModel) return { ok: false, reason: "unknown-model" };
  if (!isPriced(currentModel)) return { ok: false, reason: "no-price" };
  if (!canServe(line, currentModel)) return { ok: false, reason: "too-long" };

  const placements = catalogue.placements[line.task];
  const baseline = currentCost(line, currentModel).monthlyCost;

  const toRow = (
    model: CandidateModel,
    suitability: Suitability,
  ): ComparisonRow => {
    const cost = currentCost(line, model);
    const monthlySaving = baseline - cost.monthlyCost;
    return {
      model: { id: model.id, name: model.name, provider: model.provider },
      inputPerM: model.inputPerM,
      outputPerM: model.outputPerM,
      monthlyInputCost: cost.inputCost,
      monthlyOutputCost: cost.outputCost,
      storageCost: cost.storageCost,
      monthlyCost: cost.monthlyCost,
      annualCost: cost.annualCost,
      costPerRequest: cost.costPerRequest,
      difference: -monthlySaving,
      monthlySaving,
      savingShare: baseline > 0 ? monthlySaving / baseline : 0,
      suitability,
      placement: placements[model.id],
    };
  };

  const unpriced: string[] = [];
  const rows: ComparisonRow[] = [];
  for (const model of catalogue.models) {
    if (model.id === currentModel.id) continue;
    if (!isPriced(model)) {
      unpriced.push(model.name);
      continue;
    }
    rows.push(toRow(model, suitabilityOf(line, model, placements[model.id])));
  }
  rows.sort(
    (a, b) =>
      SUITABILITY_ORDER[a.suitability] - SUITABILITY_ORDER[b.suitability] ||
      a.monthlyCost - b.monthlyCost,
  );
  return { ok: true, current: toRow(currentModel, "current"), rows, unpriced };
}
