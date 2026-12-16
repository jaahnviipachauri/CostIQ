import type { Model, TierPlacement } from "@/lib/catalog/types";

export interface Usage {
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
}

export type PricedModel = Pick<
  Model,
  "id" | "name" | "provider" | "inputPerM" | "outputPerM" | "contextTokens" | "longContext"
>;

export type LadderModel = PricedModel & { placement: Pick<TierPlacement, "tier" | "recommendable"> };

export interface LadderRow {
  id: string;
  name: string;
  provider: string;
  tier: TierPlacement["tier"];
  monthlyCost: number;
  /** Cheapest among frontier and capable models. Several rows can tie. */
  isCheapestCapable: boolean;
}

/** Monthly cost at list price, before caching or batch discounts. */
export function listCost(model: PricedModel, usage: Usage): number {
  const { longContext } = model;
  const rates = longContext && usage.inputTokens > longContext.aboveInputTokens ? longContext : model;
  const perRequest = usage.inputTokens * rates.inputPerM + usage.outputTokens * rates.outputPerM;
  return (usage.requestsPerMonth * perRequest) / 1_000_000;
}

export function priceLadder(models: readonly LadderModel[], usage: Usage): LadderRow[] {
  const rows = models
    .filter((model) => model.placement.recommendable && usage.inputTokens + usage.outputTokens <= model.contextTokens)
    .map((model) => ({
      id: model.id,
      name: model.name,
      provider: model.provider,
      tier: model.placement.tier,
      monthlyCost: listCost(model, usage),
    }))
    .sort((a, b) => b.monthlyCost - a.monthlyCost);

  const lowest = Math.min(...rows.filter((row) => row.tier <= 2).map((row) => row.monthlyCost));
  return rows.map((row) => ({ ...row, isCheapestCapable: row.tier <= 2 && row.monthlyCost - lowest < 0.005 }));
}
