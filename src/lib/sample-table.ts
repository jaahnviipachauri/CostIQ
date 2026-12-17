import { priceParts } from "@/lib/engine/price";
import { ALL_LEVERS, auditSample, LEVERS, SCENARIOS, type LeverId, type LeverState, type SampleAudit } from "@/lib/sample-audit";

/**
 * Every lever combination for every sample, priced on the server. The landing page receives these numbers
 * instead of the catalogue and engine, so the browser download stays small.
 */
export interface ScenarioView {
  id: string;
  label: string;
  title: string;
  description: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  repeatedPrefixShare: number;
  batchableShare: number;
  routedShare: number;
  baselineModel: { name: string; inputPerM: number; outputPerM: number };
  switchToName: string;
  routeToName: string;
  /** The baseline bill split into input and output. */
  baselineInput: number;
  baselineOutput: number;
  /** Keyed by leverKey(). */
  audits: Record<string, SampleAudit>;
}

export function leverKey(levers: LeverState): string {
  return LEVERS.map(({ id }) => (levers[id] ? "1" : "0")).join("");
}

function everyCombination(): LeverState[] {
  const ids: LeverId[] = LEVERS.map((lever) => lever.id);
  return Array.from({ length: 2 ** ids.length }, (_, mask) =>
    Object.fromEntries(ids.map((id, bit) => [id, Boolean(mask & (1 << bit))])) as LeverState,
  );
}

export function buildSampleTable(): ScenarioView[] {
  return SCENARIOS.map((scenario) => {
    const parts = priceParts(scenario, { portions: [{ model: scenario.baseline, share: 1 }], caching: false, batch: false });
    return {
      id: scenario.id,
      label: scenario.label,
      title: scenario.title,
      description: scenario.description,
      requestsPerMonth: scenario.requestsPerMonth,
      inputTokens: scenario.inputTokens,
      outputTokens: scenario.outputTokens,
      repeatedPrefixShare: scenario.repeatedPrefixShare,
      batchableShare: scenario.batchableShare,
      routedShare: scenario.routedShare,
      baselineModel: {
        name: scenario.baseline.name,
        inputPerM: scenario.baseline.inputPerM,
        outputPerM: scenario.baseline.outputPerM,
      },
      switchToName: scenario.switchTo.name,
      routeToName: scenario.routeTo.name,
      baselineInput: parts.input,
      baselineOutput: parts.output,
      audits: Object.fromEntries(everyCombination().map((levers) => [leverKey(levers), auditSample(scenario, levers)])),
    };
  });
}

export { ALL_LEVERS, LEVERS };
export type { LeverId, LeverState, SampleAudit };
