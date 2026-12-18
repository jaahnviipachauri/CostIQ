import { Ticker } from "@/components/motion/Ticker";
import { formatUsd } from "@/lib/format";
import type { StrategyId, WorkloadSimulation } from "@/lib/optimise/simulate";
import { STRATEGY_INFO } from "@/lib/optimise/strategy-info";

/** Where each strategy's evidence comes from, in plain words. */
const EVIDENCE: Record<string, string> = {
  benchmark: "It rests on published prices and a public benchmark for the task.",
  "published-price": "It rests on the provider's published prices.",
  assumption: "It rests on an assumption you can change in the scenario below, so measure it on your own traffic first.",
};

/**
 * The single change worth making first: the strategy with the largest saving in the chosen scenario.
 * Taken straight from the simulation's per-strategy totals, so it moves when the scenario does.
 */
export function FirstFix({ simulation }: { simulation: WorkloadSimulation }) {
  const ranked = (Object.entries(simulation.byStrategy) as [StrategyId, number][])
    .filter(([, saving]) => saving > 0)
    .sort((a, b) => b[1] - a[1]);
  const top = ranked[0];
  if (!top || simulation.monthlySaving <= 0) return null;

  const [strategy, monthly] = top;
  const info = STRATEGY_INFO[strategy];
  const share = Math.round((monthly / simulation.monthlySaving) * 100);
  // Name the target model only when every workload that switches goes to the same one.
  const targets = new Map(simulation.lines.flatMap((line) => (line.switchTo ? [[line.switchTo.id, line.switchTo]] : [])));
  const switchTo = strategy === "model" && targets.size === 1 ? [...targets.values()][0] : undefined;

  return (
    <aside aria-labelledby="first-fix-title" className="enter grid gap-x-8 gap-y-3 border-l-[3px] border-redline bg-paper py-5 pl-5 pr-5 sm:grid-cols-[auto_1fr] sm:pl-6">
      <p className="font-mono text-xs text-redline">Start here</p>
      <div>
        <h3 id="first-fix-title" className="font-serif text-xl leading-snug sm:text-2xl">
          {info.title}
          {switchTo ? ` to ${switchTo.provider} ${switchTo.name}` : ""}: about{" "}
          <span className="font-mono tabular-nums">
            <Ticker value={monthly * 12} format={formatUsd} />
          </span> a year
        </h3>
        <p className="mt-2 max-w-2xl text-[0.9375rem] leading-relaxed text-ink-soft">
          {share >= 100 ? "All" : `${share}%`} of the saving in this scenario. {info.difficulty} {EVIDENCE[info.evidence] ?? ""}
        </p>
        <a
          href={`#opportunity-${strategy}`}
          className="mt-3 inline-block text-[0.9375rem] underline decoration-hairline underline-offset-4 hover:decoration-ink"
        >
          See what it involves
        </a>
      </div>
    </aside>
  );
}

const SECTIONS = [
  { href: "#scenario-title", label: "Scenarios" },
  { href: "#chart-title", label: "Where the money goes" },
  { href: "#opportunities-title", label: "Opportunities" },
  { href: "#comparison-title", label: "Model comparison" },
  { href: "#transparency-title", label: "Method and sources" },
  { href: "#share-report-title", label: "Share a report" },
];

/** A contents strip for the long results page, so each section is one step from the top. */
export function ResultsContents() {
  return (
    <nav aria-label="Results sections" className="border-y border-hairline">
      <ol className="flex flex-wrap gap-x-6 gap-y-1 py-2.5 font-mono text-xs">
        {SECTIONS.map((section, index) => (
          <li key={section.href}>
            <a href={section.href} className="text-ink-soft hover:text-ink">
              <span className="mr-1.5 text-ink">{String(index + 1).padStart(2, "0")}</span>
              {section.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
