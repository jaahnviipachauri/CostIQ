import type { TaskType } from "@/lib/workload/limits";

export interface Source {
  url: string;
  /** ISO date on which the page was read. */
  checkedOn: string;
}

/** All prices are USD per 1 million tokens. */
export interface CacheRule {
  /** Automatic caches apply without code changes; explicit ones must be switched on. */
  mode: "automatic" | "explicit";
  readPerM: number;
  writePerM: number;
  storagePerMHour: number;
  ttlMinutes: number;
  minPrefixTokens: number;
  note?: string;
  source: Source;
}

export interface BatchRule {
  /** 0.5 means half price. */
  discount: number;
  stacksWithCache: boolean;
  source: Source;
}

export interface Model {
  id: string;
  provider: string;
  name: string;
  size: "flagship" | "mid" | "small";
  inputPerM: number;
  outputPerM: number;
  contextTokens: number;
  /** Applies to the whole request. Cache prices rise by the same ratio as input. */
  longContext?: { aboveInputTokens: number; inputPerM: number; outputPerM: number };
  cache?: CacheRule;
  batch?: BatchRule;
  /** Set when the provider has announced a shutdown. Such models are never recommended. */
  retiresOn?: string;
  priceNote?: string;
  source: Source;
}

/** 1 is frontier, 2 is capable, 3 is basic. */
export type Tier = 1 | 2 | 3;

export interface TierPlacement {
  tier: Tier;
  /** False when the score is near zero, missing, or the model is being shut down. */
  recommendable: boolean;
  evidence: string;
  sourceUrl: string;
  judgment?: string;
  /** The model's score on the task's benchmark, when one is published. Same scale for every model on that task. */
  score?: number;
}

export type TierTable = Record<TaskType, Partial<Record<string, TierPlacement>>>;
