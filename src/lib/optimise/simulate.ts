import { applyInOrder } from "@/lib/engine/levers";
import {
  canServe,
  currentCost,
  priceLine,
  type PriceConfig,
} from "@/lib/engine/price";
import { formatWhole } from "@/lib/format";
import type { Tier } from "@/lib/catalog/types";
import type { Quality } from "@/lib/workload/limits";
import type { WorkloadLine } from "@/lib/workload/schema";
import { isPriced } from "./compare";
import { recommend } from "./recommend";
import type { CandidateModel, OptimiseCatalogue } from "./types";

/** Applied in this order. Each saving is measured on top of the ones before it. */
export const STRATEGIES = [
  "model",
  "routing",
  "caching",
  "batch",
  "tokens",
] as const;
export type StrategyId = (typeof STRATEGIES)[number];

export interface Assumptions {
  /** Switch only to a model that scores at least as well as yours, or to the cheapest one your quality setting allows. */
  switchTo: "benchmark-match" | "quality-setting";
  /** Share of requests simple enough to send one tier below your quality setting. 0 turns routing off. */
  routedShare: number;
  /** Share of input and output tokens removed by shorter prompts and capped answers. 0 turns trimming off. */
  inputTrim: number;
  outputTrim: number;
}

export type ScenarioId = "conservative" | "balanced" | "aggressive";

export const SCENARIOS: Record<
  ScenarioId,
  { label: string; summary: string; assumptions: Assumptions }
> = {
  conservative: {
    label: "Conservative",
    summary:
      "Published prices only: caching and batch where your numbers allow, and a model switch only to one that scores at least as well as yours.",
    assumptions: {
      switchTo: "benchmark-match",
      routedShare: 0,
      inputTrim: 0,
      outputTrim: 0,
    },
  },
  balanced: {
    label: "Balanced",
    summary:
      "The cheapest model your quality setting allows, caching and batch, plus two stated assumptions: 20% of requests are simple enough to route, and prompts can lose 10% of their input.",
    assumptions: {
      switchTo: "quality-setting",
      routedShare: 0.2,
      inputTrim: 0.1,
      outputTrim: 0,
    },
  },
  aggressive: {
    label: "Aggressive",
    summary:
      "As balanced, with bigger assumptions that need testing: 40% of requests routed, 20% less input and 15% shorter answers.",
    assumptions: {
      switchTo: "quality-setting",
      routedShare: 0.4,
      inputTrim: 0.2,
      outputTrim: 0.15,
    },
  },
};

export type OutcomeStatus =
  "applied" | "raises-cost" | "not-applicable" | "off";

export interface StrategyOutcome {
  strategy: StrategyId;
  status: OutcomeStatus;
  /** Monthly saving this strategy adds on top of the ones before it. Zero unless applied. */
  saving: number;
  /** For a strategy left out because it would raise the cost: how much it would add a month. */
  wouldAdd?: number;
  note: string;
  /** Input tokens a month the strategy touches: the repeated prefix for caching, the tokens removed for trimming. */
  eligibleTokens?: number;
  /** Requests a month the strategy touches: routed or batched requests. */
  eligibleRequests?: number;
}

export type LineSimulation =
  | {
      ok: true;
      lineId: string;
      baseline: number;
      final: number;
      outcomes: StrategyOutcome[];
      switchTo?: Pick<CandidateModel, "id" | "name" | "provider">;
      routeTo?: Pick<CandidateModel, "id" | "name" | "provider">;
    }
  | { ok: false; reason: "unknown-model" | "no-price" | "too-long" };

/** Routing sends simple requests one tier below the lowest tier the quality setting allows. */
const ROUTE_TIER: Record<Quality, Tier | null> = {
  frontier: 2,
  "good-enough": 3,
  cheapest: null,
};

const pick = (model: CandidateModel) => ({
  id: model.id,
  name: model.name,
  provider: model.provider,
});

function routeTarget(
  line: WorkloadLine,
  main: CandidateModel,
  catalogue: OptimiseCatalogue,
): CandidateModel | undefined {
  const tier = ROUTE_TIER[line.quality];
  if (tier === null) return undefined;
  const placements = catalogue.placements[line.task];
  const mainCost = currentCost(line, main).monthlyCost;
  return catalogue.models
    .filter((model) => {
      const placement = placements[model.id];
      return (
        placement?.recommendable &&
        placement.tier === tier &&
        !model.retiresOn &&
        isPriced(model) &&
        canServe(line, model)
      );
    })
    .map((model) => ({ model, cost: currentCost(line, model).monthlyCost }))
    .filter(({ cost }) => cost < mainCost)
    .sort((a, b) => a.cost - b.cost)[0]?.model;
}

/**
 * Simulates the optimisation strategies on one workload line with the cost engine. Each strategy has an
 * eligibility check; eligible ones are applied in a fixed order and priced as a whole configuration after each,
 * so a saving is only what a strategy adds on top of the earlier ones. A strategy that would raise the cost is
 * left out. Nothing here is a guarantee: model switches need testing, and routing and trimming are assumptions.
 */
export function simulateLine(
  line: WorkloadLine,
  catalogue: OptimiseCatalogue,
  assumptions: Assumptions,
): LineSimulation {
  const result = recommend(line, catalogue);
  if (!result.ok) return result;
  const current = catalogue.models.find((model) => model.id === line.modelId)!;

  const switchPick =
    assumptions.switchTo === "benchmark-match"
      ? result.recommendations.find(
          (item) => item.confidence === "benchmark-match",
        )
      : result.recommendations[0];
  const switchTo =
    switchPick &&
    catalogue.models.find((model) => model.id === switchPick.model.id);
  const main = switchTo ?? current;
  const routeTo =
    assumptions.routedShare > 0
      ? routeTarget(line, main, catalogue)
      : undefined;

  const requests = line.requestsPerMonth;
  const prefixTokens = line.inputTokens * line.repeatedPrefixShare;
  const notes: Record<
    StrategyId,
    {
      status: Exclude<OutcomeStatus, "applied" | "raises-cost"> | "try";
      note: string;
    }
  > = {
    model: switchTo
      ? {
          status: "try",
          note: `Move to ${switchTo.provider} ${switchTo.name}.`,
        }
      : {
          status: "not-applicable",
          note:
            assumptions.switchTo === "benchmark-match" &&
            result.recommendations.length > 0
              ? `None of the cheaper models scores at least as well as ${current.name} on this task's benchmark.`
              : (result.reasonForNone ?? "No cheaper model qualifies."),
        },
    routing:
      assumptions.routedShare <= 0
        ? { status: "off", note: "Off in this scenario." }
        : ROUTE_TIER[line.quality] === null
          ? {
              status: "not-applicable",
              note: '"Cheapest that works" already allows every tier, so there is nothing lower to route to.',
            }
          : routeTo
            ? {
                status: "try",
                note: `Send the simplest ${Math.round(assumptions.routedShare * 100)}% of requests to ${routeTo.provider} ${routeTo.name}.`,
              }
            : {
                status: "not-applicable",
                note: "No cheaper model with evidence sits one tier below your quality setting.",
              },
    caching: line.usesCaching
      ? {
          status: "not-applicable",
          note: "You already use prompt caching; today's cost includes it.",
        }
      : line.repeatedPrefixShare <= 0
        ? {
            status: "not-applicable",
            note: "Your requests have no repeated prefix to cache.",
          }
        : !main.cache
          ? {
              status: "not-applicable",
              note: `${main.name} has no published caching price.`,
            }
          : prefixTokens < main.cache.minPrefixTokens
            ? {
                status: "not-applicable",
                note: `Your repeated prefix (${formatWhole(prefixTokens)} tokens) is below ${main.name}'s ${formatWhole(main.cache.minPrefixTokens)}-token minimum.`,
              }
            : {
                status: "try",
                note: `Read the repeated ${formatWhole(prefixTokens)}-token prefix from ${main.name}'s cache.`,
              },
    batch: line.usesBatch
      ? {
          status: "not-applicable",
          note: "You already use the batch API; today's cost includes it.",
        }
      : line.batchableShare <= 0
        ? {
            status: "not-applicable",
            note: "You said none of your requests can wait for a batch.",
          }
        : !main.batch
          ? {
              status: "not-applicable",
              note: `${main.name} has no published batch API price.`,
            }
          : {
              status: "try",
              note: `Send the ${Math.round(line.batchableShare * 100)}% of requests that can wait through the batch API.`,
            },
    tokens:
      assumptions.inputTrim <= 0 && assumptions.outputTrim <= 0
        ? { status: "off", note: "Off in this scenario." }
        : {
            status: "try",
            note: `Assumes ${Math.round(assumptions.inputTrim * 100)}% fewer input and ${Math.round(assumptions.outputTrim * 100)}% fewer output tokens.`,
          },
  };

  const order = STRATEGIES.filter(
    (strategy) => notes[strategy].status === "try",
  );
  const price = (applied: ReadonlySet<StrategyId>) => {
    const model = applied.has("model") ? main : current;
    const routed =
      applied.has("routing") && routeTo ? assumptions.routedShare : 0;
    const portions: PriceConfig["portions"] =
      routed > 0 && routeTo
        ? [
            { model, share: 1 - routed },
            { model: routeTo, share: routed },
          ]
        : [{ model, share: 1 }];
    const usage = applied.has("tokens")
      ? {
          ...line,
          inputTokens: line.inputTokens * (1 - assumptions.inputTrim),
          outputTokens: line.outputTokens * (1 - assumptions.outputTrim),
        }
      : line;
    return priceLine(usage, {
      portions,
      caching: line.usesCaching || applied.has("caching"),
      batch: line.usesBatch || applied.has("batch"),
    });
  };
  const run = applyInOrder(order, price);

  const eligible: Record<
    StrategyId,
    Pick<StrategyOutcome, "eligibleTokens" | "eligibleRequests">
  > = {
    model: { eligibleRequests: requests },
    routing: {
      eligibleRequests: Math.round(requests * assumptions.routedShare),
    },
    caching: { eligibleTokens: Math.round(requests * prefixTokens) },
    batch: { eligibleRequests: Math.round(requests * line.batchableShare) },
    tokens: {
      eligibleTokens: Math.round(
        requests * line.inputTokens * assumptions.inputTrim,
      ),
    },
  };

  const outcomes = STRATEGIES.map((strategy): StrategyOutcome => {
    const step = run.steps.find((item) => item.lever === strategy);
    const raised = run.raised.find((item) => item.lever === strategy);
    const { status, note } = notes[strategy];
    if (step)
      return {
        strategy,
        status: "applied",
        saving: step.saving,
        note,
        ...eligible[strategy],
      };
    if (raised) {
      return {
        strategy,
        status: "raises-cost",
        saving: 0,
        wouldAdd: raised.after - raised.before,
        note: `Left out: it would add to the bill at your volumes. ${note}`,
        ...eligible[strategy],
      };
    }
    return {
      strategy,
      status: status === "try" ? "not-applicable" : status,
      saving: 0,
      note,
    };
  });

  return {
    ok: true,
    lineId: line.id,
    baseline: run.baseline,
    final: run.final,
    outcomes,
    ...(switchTo && run.steps.some((step) => step.lever === "model")
      ? { switchTo: pick(switchTo) }
      : {}),
    ...(routeTo && run.steps.some((step) => step.lever === "routing")
      ? { routeTo: pick(routeTo) }
      : {}),
  };
}

export interface WorkloadSimulation {
  baseline: number;
  final: number;
  monthlySaving: number;
  annualSaving: number;
  /** Monthly saving as a share of the current monthly cost. */
  savingShare: number;
  byStrategy: Record<StrategyId, number>;
  lines: Extract<LineSimulation, { ok: true }>[];
  skipped: {
    lineId: string;
    reason: Extract<LineSimulation, { ok: false }>["reason"];
  }[];
}

/** Every line simulated with the same assumptions, then added up. Lines that cannot be priced are listed, not guessed. */
export function simulateWorkload(
  lines: readonly WorkloadLine[],
  catalogue: OptimiseCatalogue,
  assumptions: Assumptions,
): WorkloadSimulation {
  const done: WorkloadSimulation["lines"] = [];
  const skipped: WorkloadSimulation["skipped"] = [];
  for (const line of lines) {
    const result = simulateLine(line, catalogue, assumptions);
    if (result.ok) done.push(result);
    else skipped.push({ lineId: line.id, reason: result.reason });
  }
  const baseline = done.reduce((total, item) => total + item.baseline, 0);
  const final = done.reduce((total, item) => total + item.final, 0);
  const byStrategy = Object.fromEntries(
    STRATEGIES.map((strategy) => [
      strategy,
      done.reduce(
        (total, item) =>
          total +
          item.outcomes.find((outcome) => outcome.strategy === strategy)!
            .saving,
        0,
      ),
    ]),
  ) as Record<StrategyId, number>;
  const monthlySaving = baseline - final;
  return {
    baseline,
    final,
    monthlySaving,
    annualSaving: monthlySaving * 12,
    savingShare: baseline > 0 ? monthlySaving / baseline : 0,
    byStrategy,
    lines: done,
    skipped,
  };
}

/** Months until a one-off cost is earned back by the monthly saving. Null when nothing is saved. */
export function paybackMonths(
  oneOffCost: number,
  monthlySaving: number,
): number | null {
  if (monthlySaving <= 0) return null;
  return oneOffCost / monthlySaving;
}
