import type { Model, Source, TierPlacement } from "@/lib/catalog/types";
import type { PriceableModel } from "@/lib/engine/price";
import type { TaskType } from "@/lib/workload/limits";

/** A catalogue entry the optimiser can price and name. */
export type CandidateModel = PriceableModel & Pick<Model, "id" | "name" | "provider" | "retiresOn"> & { source?: Source };

/** Where a model stands for one task, from published benchmarks. */
export type Placement = Pick<
  TierPlacement,
  "tier" | "recommendable" | "evidence" | "sourceUrl" | "score"
>;

export type PlacementTable = Record<
  TaskType,
  Partial<Record<string, Placement>>
>;

export interface Benchmark {
  name: string;
  url: string;
  /** "index" scores are points; "share" scores are the fraction of tasks completed, shown as a percentage. */
  unit: "index" | "share";
}

/** Everything the optimiser reads. Built on the server and passed to the browser as plain data. */
export interface OptimiseCatalogue {
  models: readonly CandidateModel[];
  placements: PlacementTable;
  benchmarks: Record<TaskType, Benchmark>;
}
