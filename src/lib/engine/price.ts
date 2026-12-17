import type { Model } from "@/lib/catalog/types";
import type { WorkloadLine } from "@/lib/workload/schema";

/** A month is 30 days. */
export const MINUTES_PER_MONTH = 43_200;
const HOURS_PER_MONTH = 720;
const PER_MILLION = 1_000_000;

/** The parts of a catalogue entry the engine reads. The browser receives only these. */
export type PriceableModel = Pick<Model, "inputPerM" | "outputPerM" | "contextTokens" | "longContext" | "cache" | "batch">;

export interface PriceConfig {
  /** Shares must add up to 1. Each share of traffic is priced on its own model. */
  portions: { model: PriceableModel; share: number }[];
  caching: boolean;
  batch: boolean;
}

export interface PriceParts {
  /** Input tokens, including cache reads and writes. */
  input: number;
  output: number;
  /** Cache storage, where a provider charges for it. */
  storage: number;
}

type Usage = Pick<WorkloadLine, "requestsPerMonth" | "inputTokens" | "outputTokens" | "repeatedPrefixShare" | "batchableShare">;

/** Share of requests that find the prefix still cached, given how often requests arrive. */
export function cacheHitRate(requestsPerMonth: number, ttlMinutes: number): number {
  const lifetimesPerMonth = MINUTES_PER_MONTH / ttlMinutes;
  return 1 - Math.exp(-(requestsPerMonth / lifetimesPerMonth));
}

/** Whether one request, input and output together, fits in the model's context window. */
export function canServe(usage: Pick<Usage, "inputTokens" | "outputTokens">, model: Pick<Model, "contextTokens">): boolean {
  return usage.inputTokens + usage.outputTokens <= model.contextTokens;
}

function portionParts(usage: Usage, model: PriceableModel, requests: number, config: PriceConfig): PriceParts {
  const band = model.longContext && usage.inputTokens > model.longContext.aboveInputTokens ? model.longContext : undefined;
  const inputRate = band?.inputPerM ?? model.inputPerM;
  const outputRate = band?.outputPerM ?? model.outputPerM;
  // Cache prices rise by the same ratio as input inside a long-context band.
  const cacheScale = inputRate / model.inputPerM;

  const prefix = usage.inputTokens * usage.repeatedPrefixShare;
  const cache = config.caching && model.cache && prefix >= model.cache.minPrefixTokens ? model.cache : undefined;
  const batch = config.batch && model.batch ? model.batch : undefined;

  const batchedRequests = batch ? requests * usage.batchableShare : 0;
  const bins = [
    { count: requests - batchedRequests, multiplier: 1, cached: cache !== undefined },
    { count: batchedRequests, multiplier: 1 - (batch?.discount ?? 0), cached: cache !== undefined && batch?.stacksWithCache === true },
  ];

  const cachedRequests = bins.reduce((total, bin) => total + (bin.cached ? bin.count : 0), 0);
  const hitRate = cache ? cacheHitRate(cachedRequests, cache.ttlMinutes) : 0;
  const prefixRate = cache ? (hitRate * cache.readPerM + (1 - hitRate) * cache.writePerM) * cacheScale : inputRate;

  let input = 0;
  let output = 0;
  for (const bin of bins) {
    const inputPerRequest = bin.cached ? prefix * prefixRate + (usage.inputTokens - prefix) * inputRate : usage.inputTokens * inputRate;
    input += (bin.count * bin.multiplier * inputPerRequest) / PER_MILLION;
    output += (bin.count * bin.multiplier * usage.outputTokens * outputRate) / PER_MILLION;
  }
  const storage = cache && cache.storagePerMHour > 0 ? (prefix * cache.storagePerMHour * HOURS_PER_MONTH) / PER_MILLION : 0;
  return { input, output, storage };
}

/** Monthly cost of one configuration, split into input, output and storage. Full precision; round only for display. */
export function priceParts(usage: Usage, config: PriceConfig): PriceParts {
  return config.portions.reduce<PriceParts>(
    (total, { model, share }) => {
      const parts = portionParts(usage, model, usage.requestsPerMonth * share, config);
      return { input: total.input + parts.input, output: total.output + parts.output, storage: total.storage + parts.storage };
    },
    { input: 0, output: 0, storage: 0 },
  );
}

export function priceLine(usage: Usage, config: PriceConfig): number {
  const { input, output, storage } = priceParts(usage, config);
  return input + output + storage;
}

export interface CostBreakdown {
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  inputCost: number;
  outputCost: number;
  storageCost: number;
  monthlyCost: number;
  annualCost: number;
  costPerRequest: number;
}

/** What a line costs today: its own model, with caching and batch only where the line says they are already used. */
export function currentCost(line: Usage & Pick<WorkloadLine, "usesCaching" | "usesBatch">, model: PriceableModel): CostBreakdown {
  const parts = priceParts(line, { portions: [{ model, share: 1 }], caching: line.usesCaching, batch: line.usesBatch });
  const monthlyCost = parts.input + parts.output + parts.storage;
  return {
    monthlyInputTokens: line.requestsPerMonth * line.inputTokens,
    monthlyOutputTokens: line.requestsPerMonth * line.outputTokens,
    inputCost: parts.input,
    outputCost: parts.output,
    storageCost: parts.storage,
    monthlyCost,
    annualCost: monthlyCost * 12,
    costPerRequest: monthlyCost / line.requestsPerMonth,
  };
}

export type CostResult =
  | { ok: true; cost: CostBreakdown }
  | { ok: false; reason: "unknown-model" | "too-long" };

/** Looks the line's model up in a catalogue and prices it, refusing anything the catalogue cannot price. */
export function costLine(line: WorkloadLine, models: readonly (PriceableModel & { id: string })[]): CostResult {
  const model = models.find((candidate) => candidate.id === line.modelId);
  if (!model) return { ok: false, reason: "unknown-model" };
  if (!canServe(line, model)) return { ok: false, reason: "too-long" };
  return { ok: true, cost: currentCost(line, model) };
}
