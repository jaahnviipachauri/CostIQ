import { GrowBar } from "@/components/motion/GrowBar";
import { formatUsd } from "@/lib/format";
import { STRATEGIES, type WorkloadSimulation } from "@/lib/optimise/simulate";
import { STRATEGY_INFO } from "@/lib/optimise/strategy-info";

interface Bar {
  key: string;
  label: string;
  kind: "total" | "saving";
  /** Left edge and right edge, in dollars a month. */
  from: number;
  to: number;
  value: string;
}

/**
 * Section B: a waterfall. The current bill, each strategy's saving taken off in red, then what is left.
 * Every bar carries its own label, so it reads without a legend; the opportunity panels below hold the same figures.
 */
export function SavingsChart({
  simulation,
}: {
  simulation: WorkloadSimulation;
}) {
  const { baseline, final } = simulation;
  const bars: Bar[] = [
    {
      key: "current",
      label: "Current bill",
      kind: "total",
      from: 0,
      to: baseline,
      value: formatUsd(baseline),
    },
  ];
  let running = baseline;
  for (const strategy of STRATEGIES) {
    const saving = simulation.byStrategy[strategy];
    if (saving <= 0.005) continue;
    bars.push({
      key: strategy,
      label: STRATEGY_INFO[strategy].title,
      kind: "saving",
      from: running - saving,
      to: running,
      value: `−${formatUsd(saving)}`,
    });
    running -= saving;
  }
  bars.push({
    key: "optimised",
    label: "Optimised bill",
    kind: "total",
    from: 0,
    to: final,
    value: formatUsd(final),
  });

  const scale = (amount: number) =>
    baseline > 0 ? (amount / baseline) * 100 : 0;
  const summary =
    simulation.monthlySaving > 0.005
      ? `Monthly cost falls from ${formatUsd(baseline)} to ${formatUsd(final)}, a difference of ${formatUsd(simulation.monthlySaving)}.`
      : `Monthly cost stays at ${formatUsd(baseline)}: none of the strategies saves money with these settings.`;

  return (
    <figure
      aria-labelledby="chart-title"
      className="border border-hairline bg-paper px-5 py-5 sm:px-6"
    >
      <figcaption>
        <h3 id="chart-title" className="font-serif text-2xl">
          Where the money goes, month by month
        </h3>
        <p className="mt-1 text-[0.9375rem] text-ink-soft">{summary}</p>
      </figcaption>
      <ol className="mt-5 space-y-2.5">
        {bars.map((bar, index) => (
          <li
            key={bar.key}
            className="grid grid-cols-[minmax(0,8.5rem)_1fr] items-center gap-x-3 gap-y-1 sm:grid-cols-[11rem_1fr_6.5rem]"
          >
            <span
              className={`text-sm ${bar.kind === "total" ? "font-medium" : "text-ink-soft"}`}
            >
              {bar.label}
            </span>
            <span
              className="relative h-5 bg-recessed"
              title={`${bar.label}: ${bar.value} a month`}
              aria-hidden="true"
            >
              <GrowBar
                className={`absolute inset-y-0 ${bar.kind === "total" ? "bg-ink" : "bg-redline"}`}
                left={scale(bar.from)}
                width={Math.max(scale(bar.to - bar.from), bar.to > bar.from ? 0.4 : 0)}
                index={index}
                from={bar.kind === "saving" ? "right" : "left"}
              />
            </span>
            <span
              className={`col-start-2 font-mono text-sm tabular-nums sm:col-start-3 sm:text-right ${bar.kind === "saving" ? "text-redline" : "font-semibold"}`}
            >
              <span className="sr-only">{bar.label}: </span>
              {bar.value}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm text-ink-soft">
        Red is money the strategies take off; each saving is measured after the
        ones above it, so they add up to the difference.
      </p>
    </figure>
  );
}
