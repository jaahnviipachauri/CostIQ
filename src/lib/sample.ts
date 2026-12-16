import { findModel, MODELS } from "@/lib/catalog/models";
import { TIERS } from "@/lib/catalog/tiers";
import type { Model } from "@/lib/catalog/types";
import { listCost, priceLadder, type LadderRow, type Usage } from "@/lib/engine/list-price";
import type { TaskType } from "@/lib/workload/limits";

/** An invented workload. The volumes are made up; every price comes from the sourced catalogue. */
export const SAMPLE_TAGGING: Usage = { requestsPerMonth: 200_000, inputTokens: 600, outputTokens: 20 };

interface SampleLine {
  name: string;
  volume: string;
  from: Model;
  to: Model;
  currentCost: number;
  suggestedCost: number;
}

function requireModel(id: string): Model {
  const model = findModel(id);
  if (!model) throw new Error(`The sample uses a model that is not in the catalogue: ${id}`);
  return model;
}

function sampleLine(name: string, volume: string, usage: Usage, fromId: string, toId: string): SampleLine {
  const from = requireModel(fromId);
  const to = requireModel(toId);
  return { name, volume, from, to, currentCost: listCost(from, usage), suggestedCost: listCost(to, usage) };
}

export const SAMPLE_LINES: SampleLine[] = [
  sampleLine(
    "Support chat",
    "60,000 chats a month",
    { requestsPerMonth: 60_000, inputTokens: 3_500, outputTokens: 400 },
    "gpt-6.3-astra",
    "gpt-6.2-sol",
  ),
  sampleLine(
    "Ticket tagging",
    "400,000 tickets a month",
    { requestsPerMonth: 400_000, inputTokens: 700, outputTokens: 30 },
    "claude-opus-5-5",
    "gpt-6-luna",
  ),
];

export function ladderFor(task: TaskType, usage: Usage): LadderRow[] {
  const models = MODELS.flatMap((model) => {
    const placement = TIERS[task][model.id];
    return placement ? [{ ...model, placement }] : [];
  });
  return priceLadder(models, usage);
}
