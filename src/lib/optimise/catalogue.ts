import { MODELS } from "@/lib/catalog/models";
import { TASK_RULES, TIERS } from "@/lib/catalog/tiers";
import { TASK_TYPES, type TaskType } from "@/lib/workload/limits";
import type { Benchmark, OptimiseCatalogue, PlacementTable } from "./types";

/** The optimiser's view of the real catalogue: prices, tier placements and the benchmark behind each task. */
export function catalogueFromCatalog(): OptimiseCatalogue {
  const models = MODELS.map(
    ({
      id,
      name,
      provider,
      inputPerM,
      outputPerM,
      contextTokens,
      longContext,
      cache,
      batch,
      retiresOn,
      source,
    }) => ({
      id,
      name,
      provider,
      inputPerM,
      outputPerM,
      contextTokens,
      longContext,
      cache,
      batch,
      retiresOn,
      source,
    }),
  );
  const placements = Object.fromEntries(
    TASK_TYPES.map((task) => [
      task,
      Object.fromEntries(
        Object.entries(TIERS[task]).flatMap(([id, placement]) =>
          placement
            ? [
                [
                  id,
                  {
                    tier: placement.tier,
                    recommendable: placement.recommendable,
                    evidence: placement.evidence,
                    sourceUrl: placement.sourceUrl,
                    score: placement.score,
                  },
                ],
              ]
            : [],
        ),
      ),
    ]),
  ) as PlacementTable;
  const benchmarks = Object.fromEntries(
    TASK_TYPES.map((task) => {
      const rule = TASK_RULES[task];
      return [
        task,
        {
          name: rule.benchmark,
          url: rule.url,
          unit: rule.metric === "intelligence" ? "index" : "share",
        },
      ];
    }),
  ) as Record<TaskType, Benchmark>;
  return { models, placements, benchmarks };
}
