import type { StrategyId } from "./simulate";

export type EvidenceKind = "published-price" | "benchmark" | "assumption";

export interface StrategyInfo {
  title: string;
  description: string;
  difficulty: string;
  evidence: EvidenceKind;
  /** What the figure rests on, in one sentence. */
  basis: string;
}

export const EVIDENCE_NAMES: Record<EvidenceKind, string> = {
  "published-price": "Published price",
  benchmark: "Public benchmark, needs your own test",
  assumption: "Assumption you can change",
};

/** What each strategy is, how hard it is to adopt, and what its figure rests on. */
export const STRATEGY_INFO: Record<StrategyId, StrategyInfo> = {
  model: {
    title: "Model switching",
    description:
      "Move a workload to a cheaper model that has published benchmark evidence for its task and sits inside your quality setting.",
    difficulty: "Low to medium: change the model ID; another provider also means a new key and SDK calls.",
    evidence: "benchmark",
    basis: "List prices, and a public benchmark for the task. Your own prompts may score differently.",
  },
  routing: {
    title: "Intelligent routing",
    description:
      "Send requests simple enough for a model one tier below your quality setting there, and the rest to your main model. This is a simulation: COSTIQ does not see your requests.",
    difficulty: "High: needs rules or a classifier to pick simple requests, and a fallback when the smaller model fails.",
    evidence: "assumption",
    basis: "The share of simple requests is an assumption. Measure it on your own traffic.",
  },
  caching: {
    title: "Prompt caching",
    description:
      "Read the part of each prompt that repeats (system prompt, instructions, shared documents) from the provider's cache instead of paying full input price.",
    difficulty: "Low: automatic on some models; others need the cached prefix marked in code.",
    evidence: "published-price",
    basis: "Published cache prices, your repeated-prefix share, and how often requests arrive within the cache lifetime.",
  },
  batch: {
    title: "Batch processing",
    description: "Send requests that can wait through the provider's batch API at its published discount.",
    difficulty: "Medium: requests go into an asynchronous job and results can take up to 24 hours.",
    evidence: "published-price",
    basis: "The published batch discount and the share of requests you said can wait.",
  },
  tokens: {
    title: "Token reduction",
    description: "Shorter system prompts, less retrieved context and capped answer lengths mean fewer tokens on every request.",
    difficulty: "Medium: rewrite prompts and cap output, then check answers stay good enough.",
    evidence: "assumption",
    basis: "The trim percentages are assumptions, not measurements of your prompts.",
  },
};

/** Why COSTIQ adds nothing for committed or reserved capacity. */
export const CAPACITY_NOTE =
  "Our price catalogue holds no verified committed-use or reserved-capacity prices, so no capacity discount is included in any figure.";
