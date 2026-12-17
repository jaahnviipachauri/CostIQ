"use client";

import { LEVERS, type LeverId } from "@/lib/sample-table";
import { useSampleAudit } from "./SampleAuditContext";
import { num, pct, usd } from "./money";

/** The strategy comparison written as a code diff. Each toggle changes the lines, the totals and the margin ticker. */
export function DiffStrategyTable() {
  const { scenario, levers, toggleLever, audit } = useSampleAudit();
  const prefixTokens = Math.round(scenario.inputTokens * scenario.repeatedPrefixShare);

  const removed: Record<LeverId, string> = {
    model: `${scenario.baselineModel.name} on every request`,
    routing: "one model for all traffic",
    caching: `full input price for a repeated ${num(prefixTokens)}-token prefix`,
    batch: "every request answered immediately",
  };
  const added: Record<LeverId, string> = {
    model: `${scenario.switchToName} for the main traffic`,
    routing: `${pct(scenario.routedShare)} of requests routed to ${scenario.routeToName}`,
    caching: `${pct(scenario.repeatedPrefixShare)} of each prompt read from cache`,
    batch: `${pct(scenario.batchableShare)} of requests sent through the batch API`,
  };

  return (
    <div>
      <fieldset>
        <legend className="text-sm text-ink-soft">Strategies to apply, in this order:</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {LEVERS.map((lever, index) => (
            <button
              key={lever.id}
              type="button"
              aria-pressed={levers[lever.id]}
              onClick={() => toggleLever(lever.id)}
              className="inline-flex min-h-9 items-center gap-2 rounded-sm border border-ink px-3 font-mono text-[0.8125rem] aria-pressed:bg-ink aria-pressed:text-paper"
            >
              <span aria-hidden="true">{levers[lever.id] ? "■" : "□"}</span>
              <span className="sr-only">{index + 1}. </span>
              {lever.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div role="group" aria-label="Changes to the sample bill" className="mt-6 border border-hairline font-mono text-[0.8125rem] leading-relaxed">
        <p className="border-b border-hairline bg-recessed px-4 py-2 text-ink-soft">
          @@ -baseline +optimised ({num(scenario.requestsPerMonth)} req/mo · deterministic math) @@
        </p>
        {audit.steps.length === 0 && <p className="px-4 py-3 text-ink-soft">  No strategies applied. The bill is unchanged.</p>}
        {audit.steps.map((step) => (
          <div key={step.lever}>
            <p className="grid grid-cols-[1.25rem_1fr] bg-diff-del px-4 py-1.5">
              <span aria-hidden="true" className="text-redline">−</span>
              <span>
                <span className="sr-only">Removed: </span>
                {removed[step.lever]}
              </span>
            </p>
            <p className="grid grid-cols-[1.25rem_1fr_auto] gap-x-3 border-b border-rule px-4 py-1.5">
              <span aria-hidden="true">+</span>
              <span>
                <span className="sr-only">Added: </span>
                {added[step.lever]}
              </span>
              <span className="font-semibold">−{usd(step.saving)}</span>
            </p>
          </div>
        ))}
        <p className="grid grid-cols-[1.25rem_1fr_auto] gap-x-3 px-4 py-2.5">
          <span aria-hidden="true" />
          <span>monthly total</span>
          <span>
            {usd(audit.baseline)} → <span className="font-semibold">{usd(audit.final)}</span>
          </span>
        </p>
      </div>
      <p className="mt-3 text-[0.8125rem] text-ink-soft">
        Each saving is measured after the ones above it, so the lines add up to the difference and nothing is counted
        twice. Meterline&apos;s committed-capacity discount is never part of these figures.
      </p>
    </div>
  );
}
