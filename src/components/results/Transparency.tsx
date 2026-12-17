import { formatDate } from "@/lib/format";
import type { Assumptions, WorkloadSimulation } from "@/lib/optimise/simulate";
import type { OptimiseCatalogue } from "@/lib/optimise/types";
import { TASK_NAMES } from "@/lib/workload/limits";
import type { WorkloadLine } from "@/lib/workload/schema";

const pct = (share: number) => `${Math.round(share * 100)}%`;

/** Section F: where every number comes from, what is assumed, and what still needs testing. */
export function Transparency({
  lines,
  simulation,
  assumptions,
  catalogue,
}: {
  lines: readonly WorkloadLine[];
  simulation: WorkloadSimulation;
  assumptions: Assumptions;
  catalogue: OptimiseCatalogue;
}) {
  const usedIds = new Set<string>();
  for (const line of lines) usedIds.add(line.modelId);
  for (const line of simulation.lines) {
    if (line.switchTo) usedIds.add(line.switchTo.id);
    if (line.routeTo) usedIds.add(line.routeTo.id);
  }
  const priced = catalogue.models.filter((model) => usedIds.has(model.id));
  const tasks = [...new Set(lines.map((line) => line.task))];

  return (
    <section
      aria-labelledby="transparency-title"
      className="border-t border-ink pt-6"
    >
      <h3 id="transparency-title" className="font-serif text-2xl">
        How these numbers were made
      </h3>
      <p className="mt-1 max-w-3xl text-[0.9375rem] text-ink-soft">
        Every figure comes from the same deterministic code that prices your
        workload. AI is not used in any calculation. These are estimates, not
        guaranteed savings.
      </p>
      <div className="mt-5 grid gap-8 lg:grid-cols-2">
        <div>
          <h4 className="font-mono text-xs text-ink-soft">Prices used</h4>
          <ul className="mt-2 space-y-1.5 text-[0.9375rem]">
            {priced.map((model) => (
              <li key={model.id}>
                {model.provider} {model.name}:{" "}
                {model.source ? (
                  <>
                    <a
                      href={model.source.url}
                      className="underline underline-offset-4 hover:text-redline"
                    >
                      pricing page
                    </a>
                    , checked {formatDate(model.source.checkedOn)}
                  </>
                ) : (
                  "no source recorded"
                )}
              </li>
            ))}
          </ul>
          <h4 className="mt-5 font-mono text-xs text-ink-soft">
            Benchmarks used
          </h4>
          <ul className="mt-2 space-y-1.5 text-[0.9375rem]">
            {tasks.map((task) => (
              <li key={task}>
                {TASK_NAMES[task]}:{" "}
                <a
                  href={catalogue.benchmarks[task].url}
                  className="underline underline-offset-4 hover:text-redline"
                >
                  {catalogue.benchmarks[task].name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-mono text-xs text-ink-soft">
            Assumptions in this scenario
          </h4>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[0.9375rem]">
            <li>
              Model switch:{" "}
              {assumptions.switchTo === "benchmark-match"
                ? "only to a model that scores at least as well as yours on the task's benchmark."
                : "to the cheapest model your quality setting allows, even if it scores lower than yours."}
            </li>
            <li>
              Requests simple enough to route one tier down:{" "}
              {pct(assumptions.routedShare)}.
            </li>
            <li>
              Tokens cut: {pct(assumptions.inputTrim)} of input,{" "}
              {pct(assumptions.outputTrim)} of output.
            </li>
            <li>
              A month is 30 days. Cache hits follow how often your requests
              arrive within each cache&rsquo;s lifetime.
            </li>
            <li>
              Committed-capacity and negotiated discounts are not included.
            </li>
          </ul>
          <h4 className="mt-5 font-mono text-xs text-ink-soft">
            Needs real-world testing
          </h4>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[0.9375rem]">
            <li>
              Every model switch. Public benchmarks are not your prompts;
              switches marked Provisional score lower than your model.
            </li>
            <li>
              Routing and token cuts, which rest on the percentages above rather
              than on your traffic.
            </li>
          </ul>
          <h4 className="mt-5 font-mono text-xs text-ink-soft">Formulas</h4>
          <ul className="mt-2 space-y-1 font-mono text-sm">
            <li>monthly saving = current − optimised</li>
            <li>annual saving = monthly saving × 12</li>
            <li>saving % = monthly saving ÷ current × 100</li>
            <li>payback months = one-off cost ÷ monthly saving</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
