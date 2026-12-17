"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { leverKey, type LeverId, type LeverState, type SampleAudit, type ScenarioView } from "@/lib/sample-table";

interface SampleAuditValue {
  scenarios: ScenarioView[];
  scenario: ScenarioView;
  setScenarioId: (id: string) => void;
  levers: LeverState;
  toggleLever: (id: LeverId) => void;
  audit: SampleAudit;
  /** Every lever on: the fully redlined bill. */
  fullAudit: SampleAudit;
}

const Context = createContext<SampleAuditValue | null>(null);

/** One sample workload and its strategy toggles, shared by the bill, the diff and the margin ticker. */
export function SampleAuditProvider({ scenarios, children }: { scenarios: ScenarioView[]; children: React.ReactNode }) {
  const [scenarioId, setScenarioId] = useState(scenarios[0].id);
  const [levers, setLevers] = useState<LeverState>({ model: true, routing: true, caching: true, batch: true });

  const value = useMemo(() => {
    const scenario = scenarios.find((item) => item.id === scenarioId) ?? scenarios[0];
    return {
      scenarios,
      scenario,
      setScenarioId,
      levers,
      toggleLever: (id: LeverId) => setLevers((current) => ({ ...current, [id]: !current[id] })),
      audit: scenario.audits[leverKey(levers)],
      fullAudit: scenario.audits["1111"],
    };
  }, [scenarios, scenarioId, levers]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useSampleAudit(): SampleAuditValue {
  const value = useContext(Context);
  if (!value) throw new Error("useSampleAudit must be used inside SampleAuditProvider");
  return value;
}
