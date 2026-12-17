import { findModel } from "@/lib/catalog/models";
import type { Model } from "@/lib/catalog/types";
import { applyInOrder } from "@/lib/engine/levers";
import { priceLine, type PriceConfig } from "@/lib/engine/price";

/**
 * Sample workloads for the landing page. The volumes and shares are invented and labelled as a sample;
 * every price comes from the sourced catalogue, and every total from the tested cost engine.
 */
export type LeverId = "model" | "routing" | "caching" | "batch";
export type LeverState = Record<LeverId, boolean>;

/** The order savings are applied in. Each saving is measured after the ones before it, so none is counted twice. */
export const LEVERS: readonly { id: LeverId; label: string }[] = [
  { id: "model", label: "Switch model" },
  { id: "routing", label: "Intelligent routing" },
  { id: "caching", label: "Prompt caching" },
  { id: "batch", label: "Batch processing" },
];

export const ALL_LEVERS: LeverState = {
  model: true,
  routing: true,
  caching: true,
  batch: true,
};

export interface Scenario {
  id: string;
  label: string;
  title: string;
  description: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  /** Share of each request's input that is the same every time. */
  repeatedPrefixShare: number;
  /** Share of requests that can wait 24 hours. */
  batchableShare: number;
  baseline: Model;
  switchTo: Model;
  routeTo: Model;
  /** Share of traffic sent to the small model when routing is on. */
  routedShare: number;
}

function model(id: string): Model {
  const found = findModel(id);
  if (!found)
    throw new Error(`Sample uses a model that is not in the catalogue: ${id}`);
  return found;
}

export const SCENARIOS: readonly Scenario[] = [
  {
    id: "support",
    label: "Support bot",
    title: "E-commerce support",
    description:
      "We run a customer support chatbot for an online shop on GPT-6.3 Astra. It handles about 50,000 conversations a month. Each request sends around 1,500 input tokens, most of it the same system prompt, and gets about 400 tokens back.",
    requestsPerMonth: 50_000,
    inputTokens: 1_500,
    outputTokens: 400,
    repeatedPrefixShare: 0.8,
    batchableShare: 0.2,
    baseline: model("gpt-6.3-astra"),
    switchTo: model("gpt-6.2-sol"),
    routeTo: model("gpt-6-luna"),
    routedShare: 0.6,
  },
  {
    id: "rag",
    label: "RAG search",
    title: "Internal document Q&A",
    description:
      "Our staff search internal documents with Claude Opus 5.5. About 20,000 questions a month, each with roughly 6,000 tokens of retrieved context and a 500-token answer. The instructions at the start are the same for every question.",
    requestsPerMonth: 20_000,
    inputTokens: 6_000,
    outputTokens: 500,
    repeatedPrefixShare: 0.35,
    batchableShare: 0.1,
    baseline: model("claude-opus-5-5"),
    switchTo: model("claude-sonnet-5-5"),
    routeTo: model("claude-haiku-5-5"),
    routedShare: 0.5,
  },
  {
    id: "extraction",
    label: "Batch extraction",
    title: "Invoice extraction",
    description:
      "We pull fields out of 300,000 supplier invoices a month with Gemini 4 Carbon. Each invoice is about 6,000 input tokens including a long fixed instruction block, and the answer is about 150 tokens. Nearly all of it could run overnight.",
    requestsPerMonth: 300_000,
    inputTokens: 6_000,
    outputTokens: 150,
    repeatedPrefixShare: 0.7,
    batchableShare: 0.9,
    baseline: model("gemini-4-carbon"),
    switchTo: model("gemini-4-hydrogen"),
    routeTo: model("gemini-3.5-flash-lite"),
    routedShare: 0.7,
  },
];

export interface AuditStep {
  lever: LeverId;
  before: number;
  after: number;
  saving: number;
}

export interface SampleAudit {
  baseline: number;
  final: number;
  steps: AuditStep[];
}

function configFor(scenario: Scenario, on: LeverState): PriceConfig {
  const main = on.model ? scenario.switchTo : scenario.baseline;
  const portions = on.routing
    ? [
        { model: main, share: 1 - scenario.routedShare },
        { model: scenario.routeTo, share: scenario.routedShare },
      ]
    : [{ model: main, share: 1 }];
  return { portions, caching: on.caching, batch: on.batch };
}

/** Monthly cost before and after the chosen levers, with each lever's saving measured in order. */
export function auditSample(
  scenario: Scenario,
  levers: LeverState,
): SampleAudit {
  const order = LEVERS.map(({ id }) => id).filter((id) => levers[id]);
  const price = (applied: ReadonlySet<LeverId>) =>
    priceLine(
      scenario,
      configFor(scenario, {
        model: applied.has("model"),
        routing: applied.has("routing"),
        caching: applied.has("caching"),
        batch: applied.has("batch"),
      }),
    );
  const { baseline, final, steps } = applyInOrder(order, price, {
    keepCostlier: true,
  });
  return { baseline, final, steps };
}
