import { formatUsd } from "@/lib/format";
import {
  STRATEGIES,
  type StrategyId,
  type StrategyOutcome,
  type WorkloadSimulation,
} from "@/lib/optimise/simulate";
import {
  CAPACITY_NOTE,
  EVIDENCE_NAMES,
  STRATEGY_INFO,
} from "@/lib/optimise/strategy-info";

const STATUS_NAMES: Record<StrategyOutcome["status"], string> = {
  applied: "Applied",
  "raises-cost": "Left out: would cost more",
  "not-applicable": "Does not apply",
  off: "Off in this scenario",
};

function Panel({
  strategy,
  simulation,
  names,
}: {
  strategy: StrategyId;
  simulation: WorkloadSimulation;
  names: Record<string, string>;
}) {
  const info = STRATEGY_INFO[strategy];
  const saving = simulation.byStrategy[strategy];
  const outcomes = simulation.lines.map((line) => ({
    name: names[line.lineId] ?? "Workload",
    outcome: line.outcomes.find((item) => item.strategy === strategy)!,
  }));
  const appliedCount = outcomes.filter(
    ({ outcome }) => outcome.status === "applied",
  ).length;
  const several = outcomes.length > 1;

  return (
    <article
      aria-labelledby={`opportunity-${strategy}`}
      className="opportunity flex flex-col border-t-2 border-ink bg-paper px-5 py-4 transition-[box-shadow,transform] duration-200 ease-out hover:shadow-lift motion-safe:hover:-translate-y-0.5"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h4 id={`opportunity-${strategy}`} className="font-medium">
          {info.title}
        </h4>
        <p
          className={`font-mono text-lg tabular-nums ${saving > 0.005 ? "text-redline" : "text-ink-soft"}`}
        >
          {saving > 0.005 ? `−${formatUsd(saving)}` : "$0"}
          <span className="text-xs text-ink-soft"> /mo</span>
        </p>
      </div>
      <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">
        {info.description}
      </p>

      <dl className="mt-3 space-y-2 text-sm">
        <div>
          <dt className="font-mono text-xs text-ink-soft">Applicability</dt>
          <dd className="mt-0.5">
            {several && (
              <p>
                {appliedCount === 0
                  ? "Applies to none of your workloads."
                  : `Applies to ${appliedCount} of ${outcomes.length} workloads.`}
              </p>
            )}
            <ul className="space-y-1">
              {outcomes.map(({ name, outcome }, index) => (
                <li key={`${name}-${index}`}>
                  {several && <span className="font-medium">{name}: </span>}
                  <span
                    className={
                      outcome.status === "raises-cost"
                        ? "text-advisory-ink"
                        : ""
                    }
                  >
                    {STATUS_NAMES[outcome.status]}. {outcome.note}
                  </span>
                  {outcome.status === "raises-cost" &&
                    outcome.wouldAdd !== undefined && (
                      <span className="text-advisory-ink">
                        {" "}
                        It would add {formatUsd(outcome.wouldAdd)} a month.
                      </span>
                    )}
                </li>
              ))}
            </ul>
          </dd>
        </div>
        <div>
          <dt className="font-mono text-xs text-ink-soft">
            Implementation difficulty
          </dt>
          <dd className="mt-0.5">{info.difficulty}</dd>
        </div>
        <div>
          <dt className="font-mono text-xs text-ink-soft">Rests on</dt>
          <dd className="mt-0.5">{info.basis}</dd>
        </div>
      </dl>
      <p className="mt-auto pt-3">
        <span className="inline-block rounded-sm border border-hairline px-2 py-0.5 font-mono text-xs">
          {EVIDENCE_NAMES[info.evidence]}
        </span>
      </p>
    </article>
  );
}

/** Section D: one panel per strategy, plus a note on committed capacity, which is never counted. */
export function OpportunityPanels({
  simulation,
  names,
}: {
  simulation: WorkloadSimulation;
  names: Record<string, string>;
}) {
  return (
    <section aria-labelledby="opportunities-title">
      <h3 id="opportunities-title" className="font-serif text-2xl">
        Optimisation opportunities
      </h3>
      <p className="mt-1 max-w-3xl text-[0.9375rem] text-ink-soft">
        Applied in this order. Each figure is what a strategy saves on top of
        the ones before it.
      </p>
      <div className="mt-5 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {STRATEGIES.map((strategy) => (
          <Panel
            key={strategy}
            strategy={strategy}
            simulation={simulation}
            names={names}
          />
        ))}
        <article
          aria-labelledby="opportunity-capacity"
          className="border-t-2 border-hairline bg-recessed px-5 py-4"
        >
          <h4 id="opportunity-capacity" className="font-medium">
            Committed capacity
          </h4>
          <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">
            {CAPACITY_NOTE}
          </p>
        </article>
      </div>
    </section>
  );
}
