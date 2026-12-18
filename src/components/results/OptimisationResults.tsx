"use client";

import { useMemo, useState } from "react";
import { formatUsd } from "@/lib/format";
import {
  SCENARIOS,
  paybackMonths,
  simulateWorkload,
  type Assumptions,
  type ScenarioId,
} from "@/lib/optimise/simulate";
import type { OptimiseCatalogue } from "@/lib/optimise/types";
import type { WorkloadLine } from "@/lib/workload/schema";
import { BillSizeNote } from "./BillSizeNote";
import { FirstFix, ResultsContents } from "./FirstFix";
import { ModelComparison } from "./ModelComparison";
import { OpportunityPanels } from "./OpportunityPanels";
import { ResultsOverview } from "./ResultsOverview";
import { SavingsChart } from "./SavingsChart";
import { ShareReportPanel } from "./ShareReportPanel";
import { ScenarioSimulator } from "./ScenarioSimulator";
import { Transparency } from "./Transparency";

function Payback({
  oneOffCost,
  monthlySaving,
}: {
  oneOffCost: string;
  monthlySaving: number;
}) {
  const cost = Number(oneOffCost);
  if (oneOffCost.trim() === "" || !Number.isFinite(cost) || cost < 0)
    return null;
  const months = paybackMonths(cost, monthlySaving);
  return (
    <p role="status" className="border-l-2 border-ink pl-4 text-[0.9375rem]">
      {months === null
        ? `With no monthly saving, a one-off cost of ${formatUsd(cost)} never pays back.`
        : months === 0
          ? "With no one-off cost, the saving starts in the first month."
          : `A one-off cost of ${formatUsd(cost)} pays back in about ${months < 1 ? "less than a month" : `${months.toFixed(1)} months`}.`}
    </p>
  );
}

/** The optimisation dashboard: overview, scenarios, chart, opportunities, model comparison and sources. */
export function OptimisationResults({
  lines,
  names,
  catalogue,
}: {
  lines: readonly WorkloadLine[];
  names: Record<string, string>;
  catalogue: OptimiseCatalogue;
}) {
  const [scenario, setScenario] = useState<ScenarioId>("balanced");
  const [assumptions, setAssumptions] = useState<Assumptions>(
    SCENARIOS.balanced.assumptions,
  );
  const [oneOffCost, setOneOffCost] = useState("");
  const simulation = useMemo(
    () => simulateWorkload(lines, catalogue, assumptions),
    [lines, catalogue, assumptions],
  );
  const pricedRequests = useMemo(() => {
    const priced = new Set(simulation.lines.map((line) => line.lineId));
    return lines.filter((line) => priced.has(line.id)).reduce((total, line) => total + line.requestsPerMonth, 0);
  }, [lines, simulation]);

  return (
    <section
      aria-labelledby="results-title"
      className="enter space-y-10 border-t-[3px] border-ink pt-8"
    >
      <div>
        <p className="font-mono text-xs text-ink-soft">
          04 Compare · 05 Optimise
        </p>
        <h2 id="results-title" className="mt-1 font-serif text-3xl sm:text-4xl">
          Where you could spend less
        </h2>
      </div>

      <ResultsOverview
        simulation={simulation}
        scenarioLabel={SCENARIOS[scenario].label}
        requestsPerMonth={pricedRequests}
      />
      <FirstFix simulation={simulation} />
      <ResultsContents />
      {simulation.skipped.length > 0 && (
        <p role="alert" className="text-[0.9375rem] text-redline">
          {simulation.skipped.length === 1
            ? "One workload"
            : `${simulation.skipped.length} workloads`}{" "}
          could not be priced and{" "}
          {simulation.skipped.length === 1 ? "is" : "are"} left out of these
          figures.
        </p>
      )}
      <BillSizeNote
        baseline={simulation.baseline}
        optimised={simulation.final}
      />

      <ScenarioSimulator
        scenario={scenario}
        assumptions={assumptions}
        oneOffCost={oneOffCost}
        onScenario={(id) => {
          setScenario(id);
          setAssumptions(SCENARIOS[id].assumptions);
        }}
        onAssumptions={setAssumptions}
        onOneOffCost={setOneOffCost}
      />
      <Payback
        oneOffCost={oneOffCost}
        monthlySaving={simulation.monthlySaving}
      />

      <SavingsChart simulation={simulation} />
      <OpportunityPanels simulation={simulation} names={names} />
      <ModelComparison lines={lines} names={names} catalogue={catalogue} />
      <Transparency
        lines={lines}
        simulation={simulation}
        assumptions={assumptions}
        catalogue={catalogue}
      />
      <ShareReportPanel
        lines={lines}
        names={names}
        scenario={scenario}
        assumptions={assumptions}
      />
    </section>
  );
}
