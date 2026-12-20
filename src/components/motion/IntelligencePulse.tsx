"use client";

import { m } from "motion/react";
import { useSampleAudit } from "@/components/invoice/SampleAuditContext";
import { usdWhole } from "@/components/invoice/money";
import { EASE_MECHANICAL, TIMING } from "@/lib/motion";
import type { LeverId } from "@/lib/sample-audit";

const LABEL: Record<LeverId, string> = { model: "Model", routing: "Routing", caching: "Cache", batch: "Batch" };
const ROW_DELAY = 0.14;

/**
 * The COSTIQ Intelligence Pulse, set as a ledger strip: one ruled row per stage of the sample bill, in the order
 * the engine applies the strategies. Each row keeps a thin ink bar for what is still spent and strikes the cut
 * through in red pen, the way the red-pen review marks lines further down. The strikes are drawn row by row when
 * the page loads and again only when the sample changes, so the movement always means new figures. Every value
 * comes from the cost engine's sample audit.
 */
export function IntelligencePulse() {
  const { scenario, fullAudit } = useSampleAudit();
  const top = fullAudit.baseline || 1;
  const share = (value: number) => `${(value / top) * 100}%`;

  const rows = [
    { key: "today", label: "Today", value: fullAudit.baseline, cut: 0, before: fullAudit.baseline },
    ...fullAudit.steps.map((step) => ({
      key: step.lever,
      label: LABEL[step.lever],
      value: step.after,
      cut: step.saving,
      before: step.before,
    })),
  ];

  return (
    <figure aria-labelledby="pulse-caption" className="enter w-full max-w-md [--enter-delay:240ms] lg:max-w-none">
      <figcaption id="pulse-caption" className="flex items-baseline justify-between gap-3 border-y-[3px] border-double border-ink py-1.5 font-mono text-[0.6875rem]">
        <span>Intelligence pulse</span>
        <span className="text-ink-soft">Sample · {scenario.label}</span>
      </figcaption>

      <ol key={scenario.id} className="font-mono text-[0.75rem] tabular-nums">
        {rows.map((row, index) => (
          <li key={row.key} className="grid grid-cols-[4.25rem_minmax(0,1fr)_4.5rem] items-center gap-3 border-b border-rule py-2.5">
            <span className="text-ink-soft">{row.label}</span>

            <span aria-hidden="true" className="relative h-2">
              {/* What is still spent after this stage. */}
              <span className="absolute inset-y-0 left-0 bg-ink" style={{ width: share(row.value) }} />
              {/* What this stage removed, struck through in red pen. */}
              {row.cut > 0 && (
                <m.span
                  className="absolute inset-y-0 origin-left"
                  style={{ left: share(row.value), width: share(row.before - row.value) }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.35 + index * ROW_DELAY, duration: TIMING.enter, ease: EASE_MECHANICAL }}
                >
                  <span className="absolute inset-0 border border-redline/50" />
                  <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-redline" />
                </m.span>
              )}
            </span>

            <span className="text-right">
              <span className="block">{usdWhole(row.value)}</span>
              {row.cut > 0 && <span className="block text-[0.6875rem] text-redline">−{usdWhole(row.cut)}</span>}
            </span>
          </li>
        ))}
      </ol>

      <p className="flex items-baseline justify-between gap-3 border-b-[3px] border-double border-ink py-2 font-mono">
        <span className="text-[0.6875rem] text-ink-soft">Redlined, a month</span>
        <span>
          {usdWhole(fullAudit.baseline)} → <span className="text-base">{usdWhole(fullAudit.final)}</span>
        </span>
      </p>
      <p className="mt-2 text-xs text-ink-soft">Invented volumes, real list prices, priced by the same engine as your audit.</p>
    </figure>
  );
}
