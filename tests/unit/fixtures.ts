import type { Model } from "@/lib/catalog/types";
import type { WorkloadLine } from "@/lib/workload/schema";

/** Made-up models with round prices, so live price updates never break engine tests. */
const source = { url: "https://example.com/pricing", checkedOn: "2026-12-17" };

export const A: Model = {
  id: "fixture-a",
  provider: "Fixture",
  name: "A",
  size: "flagship",
  inputPerM: 10,
  outputPerM: 30,
  contextTokens: 1_000_000,
  cache: {
    mode: "explicit",
    readPerM: 1,
    writePerM: 12.5,
    storagePerMHour: 0,
    ttlMinutes: 5,
    minPrefixTokens: 1_024,
    source,
  },
  batch: { discount: 0.5, stacksWithCache: false, source },
  source,
};

export const B: Model = { ...A, id: "fixture-b", name: "B", size: "mid", inputPerM: 1, outputPerM: 3, cache: undefined, batch: undefined };

export const S: Model = { ...B, id: "fixture-s", name: "S", size: "small", inputPerM: 0.1, outputPerM: 0.3 };

export function line(change: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "line-1",
    modelId: A.id,
    requestsPerMonth: 100_000,
    inputTokens: 1_000,
    outputTokens: 500,
    task: "chat",
    quality: "good-enough",
    repeatedPrefixShare: 0,
    batchableShare: 0,
    usesCaching: false,
    usesBatch: false,
    ...change,
  };
}
