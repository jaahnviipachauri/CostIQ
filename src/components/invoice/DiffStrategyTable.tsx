"use client";

import { AnimatePresence, m } from "motion/react";
import { Reprint } from "@/components/motion/Reprint";
import { DURATION, EASE_MECHANICAL } from "@/lib/motion";
import { LEVERS, type LeverId } from "@/lib/sample-table";
import { useSampleAudit } from "./SampleAuditContext";
import { num, pct, usd } from "./money";

const patch = { duration: DURATION.patch, ease: EASE_MECHANICAL };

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
        <div className="relative">
          <AnimatePresence initial={false} mode="popLayout">
            {audit.steps.map((step, index) => (
              <m.div key={step.lever} exit={{ opacity: 0, transition: { duration: 0.1 } }}>
                <p className="relative grid grid-cols-[1.25rem_1fr] bg-diff-del px-4 py-1.5">
                  <span aria-hidden="true" className="text-redline">−</span>
                  <span className="relative justify-self-start">
                    <span className="sr-only">Removed: </span>
                    {removed[step.lever]}
                    {/* A strike drawn once, when a strategy is switched on. */}
                    <m.span
                      aria-hidden="true"
                      data-motion="strike"
                      data-print="hide"
                      initial={{ scaleX: 0, opacity: 1 }}
                      animate={{ scaleX: 1, opacity: 0 }}
                      transition={{ scaleX: patch, opacity: { duration: 0.2, delay: 0.3 } }}
                      className="absolute inset-x-0 top-1/2 h-px origin-left bg-redline"
                    />
                  </span>
                </p>
                <m.p
                  data-motion="patch"
                  initial={{ clipPath: "inset(0 0 100% 0)" }}
                  animate={{ clipPath: "inset(0 0 0% 0)" }}
                  transition={{ ...patch, delay: DURATION.patchStagger * (index + 1) }}
                  className="grid grid-cols-[1.25rem_1fr_auto] gap-x-3 border-b border-rule px-4 py-1.5"
                >
                  <span aria-hidden="true">+</span>
                  <span>
                    <span className="sr-only">Added: </span>
                    {added[step.lever]}
                  </span>
                  <Reprint row={index} className="font-semibold" value={`−${usd(step.saving)}`} />
                </m.p>
              </m.div>
            ))}
          </AnimatePresence>
        </div>
        <p className="grid grid-cols-[1.25rem_1fr_auto] gap-x-3 px-4 py-2.5">
          <span aria-hidden="true" />
          <span>monthly total</span>
          <span>
            {usd(audit.baseline)} → <Reprint row={audit.steps.length} className="font-semibold" value={usd(audit.final)} />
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
