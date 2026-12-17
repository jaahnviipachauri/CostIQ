import { formatUsd } from "@/lib/format";
import type { WorkloadSimulation } from "@/lib/optimise/simulate";

function Figure({
  label,
  value,
  note,
  strong = false,
}: {
  label: string;
  value: string;
  note: string;
  strong?: boolean;
}) {
  return (
    <div className="border-t border-ink pt-3">
      <dt className="font-mono text-xs text-ink-soft">{label}</dt>
      <dd
        className={`mt-1 font-mono tabular-nums ${strong ? "text-3xl font-semibold sm:text-4xl" : "text-2xl sm:text-3xl"}`}
      >
        {value}
      </dd>
      <dd className="mt-1 text-sm text-ink-soft">{note}</dd>
    </div>
  );
}

/** Section A: what you spend now, and what the chosen scenario would leave you spending. */
export function ResultsOverview({
  simulation,
  scenarioLabel,
}: {
  simulation: WorkloadSimulation;
  scenarioLabel: string;
}) {
  const percent = Math.round(simulation.savingShare * 100);
  return (
    <section aria-labelledby="overview-title">
      <h3 id="overview-title" className="sr-only">
        Cost overview
      </h3>
      <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        <Figure
          label="Current monthly spend"
          value={formatUsd(simulation.baseline)}
          note="At today's list prices"
        />
        <Figure
          label="Projected annual spend"
          value={formatUsd(simulation.baseline * 12)}
          note="Monthly × 12"
        />
        <Figure
          label="Optimised monthly spend"
          value={formatUsd(simulation.final)}
          note={`${scenarioLabel} scenario`}
        />
        <Figure
          label="Potential annual savings"
          value={formatUsd(simulation.annualSaving)}
          note={
            simulation.monthlySaving > 0
              ? `${percent}% of the current bill, estimated`
              : "Nothing to save with these settings"
          }
          strong
        />
      </dl>
    </section>
  );
}
