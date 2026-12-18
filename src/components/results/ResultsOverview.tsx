import { Ticker } from "@/components/motion/Ticker";
import { formatUsd, formatUsdPrecise } from "@/lib/format";
import type { WorkloadSimulation } from "@/lib/optimise/simulate";

function LedgerRow({ label, value, note }: { label: string; value: React.ReactNode; note: string }) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 border-b border-rule py-3">
      <dt className="text-[0.9375rem]">{label}</dt>
      <dd className="font-mono text-lg tabular-nums">{value}</dd>
      <dd className="col-span-2 text-sm text-ink-soft">{note}</dd>
    </div>
  );
}

/**
 * The audit statement: the annual saving leads, with a bar showing the share of the bill it removes, and the
 * supporting figures as a ruled ledger beside it. Every figure comes from the simulation.
 */
export function ResultsOverview({
  simulation,
  scenarioLabel,
  requestsPerMonth,
}: {
  simulation: WorkloadSimulation;
  scenarioLabel: string;
  /** Requests a month across the workloads that could be priced. */
  requestsPerMonth: number;
}) {
  const percent = Math.round(simulation.savingShare * 100);
  const saves = simulation.monthlySaving > 0;
  const perRequest = (monthly: number) => (requestsPerMonth > 0 ? formatUsdPrecise(monthly / requestsPerMonth) : "–");

  return (
    <section aria-labelledby="overview-title" className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <h3 id="overview-title" className="sr-only">
        Cost overview
      </h3>
      <dl className="border-t-[3px] border-ink pt-4">
        <div>
          <dt className="font-mono text-xs text-ink-soft">Potential annual savings</dt>
          <dd className="mt-3 font-mono text-5xl font-semibold leading-none tracking-tight tabular-nums sm:text-6xl">
            <Ticker value={simulation.annualSaving} format={formatUsd} from={0} />
          </dd>
          {saves && (
            <dd aria-hidden="true" className="relative mt-5 h-2 max-w-md bg-ink">
              <span
                className="absolute inset-0 origin-right border-l border-paper bg-redline motion-safe:transition-transform motion-safe:duration-[600ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ transform: `scaleX(${simulation.savingShare})` }}
              />
            </dd>
          )}
          <dd className="mt-3 max-w-md text-[0.9375rem] leading-relaxed text-ink-soft">
            {saves ? (
              <>
                <Ticker value={percent} format={(share) => `${Math.round(share)}%`} /> of the current bill, in the{" "}
                {scenarioLabel} scenario. The red is what could go; the estimate uses list prices and is not a guarantee.
              </>
            ) : (
              "Nothing to save with these settings. Try another scenario or quality setting."
            )}
          </dd>
        </div>
      </dl>
      <dl className="border-t border-ink">
        <LedgerRow label="Current monthly spend" value={<Ticker value={simulation.baseline} format={formatUsd} />} note="At today's list prices" />
        <LedgerRow label="Projected annual spend" value={<Ticker value={simulation.baseline * 12} format={formatUsd} />} note="Monthly × 12" />
        <LedgerRow label="Optimised monthly spend" value={<Ticker value={simulation.final} format={formatUsd} />} note={`${scenarioLabel} scenario`} />
        <LedgerRow
          label="Cost per request"
          value={`${perRequest(simulation.baseline)} → ${perRequest(simulation.final)}`}
          note="Average, now and optimised"
        />
      </dl>
    </section>
  );
}
