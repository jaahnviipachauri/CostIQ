import type { CandidateModel, OptimiseCatalogue, Placement } from "@/lib/optimise/types";
import type { WorkloadLine } from "@/lib/workload/schema";

const source = { url: "https://example.com/prices", checkedOn: "2026-12-16" };

/** Invented models with round prices, so every figure in these tests can be checked by hand. */
export const BIG: CandidateModel = {
  id: "big",
  provider: "Acme",
  name: "Big",
  inputPerM: 10,
  outputPerM: 50,
  contextTokens: 200_000,
  cache: { mode: "explicit", readPerM: 1, writePerM: 12.5, storagePerMHour: 0, ttlMinutes: 5, minPrefixTokens: 1_024, source },
  batch: { discount: 0.5, stacksWithCache: true, source },
};
export const MID: CandidateModel = {
  id: "mid",
  provider: "Bolt",
  name: "Mid",
  inputPerM: 2,
  outputPerM: 10,
  contextTokens: 128_000,
  cache: { mode: "automatic", readPerM: 0.5, writePerM: 2, storagePerMHour: 0, ttlMinutes: 60, minPrefixTokens: 1_024, source },
  batch: { discount: 0.5, stacksWithCache: false, source },
};
export const SMALL: CandidateModel = { id: "small", provider: "Acme", name: "Small", inputPerM: 0.5, outputPerM: 2, contextTokens: 32_000 };
export const TWIN: CandidateModel = { id: "twin", provider: "Bolt", name: "Twin", inputPerM: 10, outputPerM: 50, contextTokens: 200_000 };
export const MYSTERY: CandidateModel = { id: "mystery", provider: "Bolt", name: "Mystery", inputPerM: 0.1, outputPerM: 0.1, contextTokens: 200_000 };
export const OLD: CandidateModel = { id: "old", provider: "Acme", name: "Old", inputPerM: 0.2, outputPerM: 0.2, contextTokens: 200_000, retiresOn: "2027-01-31" };
export const TINY: CandidateModel = { id: "tiny", provider: "Acme", name: "Tiny", inputPerM: 0.05, outputPerM: 0.1, contextTokens: 2_000 };

const placed = (tier: 1 | 2 | 3, score: number): Placement => ({
  tier,
  recommendable: true,
  evidence: `Test bench: ${score}.`,
  sourceUrl: "https://example.com/bench",
  score,
});

const CHAT: Partial<Record<string, Placement>> = {
  big: placed(1, 50),
  mid: placed(2, 30),
  small: placed(3, 12),
  twin: placed(1, 50),
  tiny: placed(3, 11),
  mystery: { tier: 3, recommendable: false, evidence: "No result published.", sourceUrl: "https://example.com/bench" },
  old: { tier: 3, recommendable: false, evidence: "Shuts down on 31 January 2027.", sourceUrl: "https://example.com/bench" },
};

export function catalogue(models: CandidateModel[] = [BIG, MID, SMALL, TWIN, MYSTERY, OLD, TINY]): OptimiseCatalogue {
  const benchmark = { name: "Test bench", url: "https://example.com/bench", unit: "index" as const };
  return {
    models,
    placements: { chat: CHAT, classification: CHAT, summarisation: CHAT, code: CHAT, rag: CHAT, agentic: CHAT },
    benchmarks: { chat: benchmark, classification: benchmark, summarisation: benchmark, code: benchmark, rag: benchmark, agentic: benchmark },
  };
}

/** 10,000 requests of 2,000 input and 500 output tokens. On Big: 20M × $10 + 5M × $50 = $200 + $250 = $450 a month. */
export function line(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "line-1",
    modelId: "big",
    requestsPerMonth: 10_000,
    inputTokens: 2_000,
    outputTokens: 500,
    task: "chat",
    quality: "good-enough",
    repeatedPrefixShare: 0,
    batchableShare: 0,
    usesCaching: false,
    usesBatch: false,
    ...overrides,
  };
}
