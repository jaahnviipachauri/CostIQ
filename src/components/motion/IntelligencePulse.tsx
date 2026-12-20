"use client";

import { m, useReducedMotion } from "motion/react";
import { useSampleAudit } from "@/components/invoice/SampleAuditContext";
import { usdWhole } from "@/components/invoice/money";
import { EASE_MECHANICAL } from "@/lib/motion";
import type { LeverId } from "@/lib/sample-audit";

const W = 360;
const H = 200;
const PAD = { top: 44, right: 12, bottom: 30, left: 12 };
const SWEEP = 1.6;

const SHORT: Record<LeverId, string> = { model: "Model", routing: "Routing", caching: "Cache", batch: "Batch" };

/**
 * The COSTIQ Intelligence Pulse: the sample bill's monthly cost as a signal, stepped down by each strategy in the
 * order the engine applies them. A red scan line crosses the ledger once and the signal is drawn behind it. It runs
 * when the page loads and again only when the sample changes, so the movement always means new figures. Every
 * value comes from the cost engine's sample audit; nothing is decorative.
 */
export function IntelligencePulse() {
  const { scenario, fullAudit } = useSampleAudit();
  const reduce = useReducedMotion();

  const levels = [fullAudit.baseline, ...fullAudit.steps.map((step) => step.after)];
  const top = fullAudit.baseline || 1;
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const segment = innerW / levels.length;
  const y = (value: number) => PAD.top + innerH * (1 - value / top);
  const x = (index: number) => PAD.left + segment * index;

  // A stepped signal: flat across each stage, a vertical drop where a strategy applies.
  const path = levels
    .map((value, index) => `${index === 0 ? "M" : "L"}${x(index)},${y(value)} L${x(index + 1)},${y(value)}`)
    .join(" ");
  const area = `${path} L${x(levels.length)},${PAD.top + innerH} L${x(0)},${PAD.top + innerH} Z`;

  const sweep = reduce ? { duration: 0 } : { duration: SWEEP, ease: EASE_MECHANICAL };
  const labelDelay = (index: number) => (reduce ? 0 : (SWEEP * (index + 1)) / levels.length);
  const saving = fullAudit.baseline - fullAudit.final;

  return (
    <figure className="enter relative w-full max-w-md border border-hairline bg-recessed [--enter-delay:240ms] lg:max-w-none">
      <figcaption className="flex items-baseline justify-between gap-3 border-b border-hairline px-4 py-2.5">
        <span className="font-mono text-[0.6875rem] text-ink-soft">Intelligence pulse · sample</span>
        <span className="font-mono text-[0.6875rem] text-ink-soft">{scenario.label}</span>
      </figcaption>

      <svg
        key={scenario.id}
        viewBox={`0 0 ${W} ${H}`}
        className="block h-auto w-full"
        role="img"
        aria-label={`Sample monthly cost falls from ${usdWhole(fullAudit.baseline)} to ${usdWhole(fullAudit.final)} as ${fullAudit.steps.length} strategies are applied in order.`}
      >
        <defs>
          <clipPath id="pulse-reveal">
            <m.rect
              x={0}
              y={0}
              height={H}
              initial={{ width: reduce ? W : 0 }}
              animate={{ width: W }}
              transition={sweep}
            />
          </clipPath>
          <linearGradient id="pulse-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-redline)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--color-redline)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* The ledger: fine rules every quarter of the baseline, a tick for each stage. */}
        {[0, 0.25, 0.5, 0.75, 1].map((share) => (
          <line
            key={share}
            x1={PAD.left}
            x2={W - PAD.right}
            y1={y(top * share)}
            y2={y(top * share)}
            stroke="var(--color-rule)"
            strokeDasharray={share === 0 ? undefined : "2 4"}
          />
        ))}
        {levels.map((_, index) => (
          <line key={index} x1={x(index)} x2={x(index)} y1={PAD.top + innerH} y2={PAD.top + innerH + 4} stroke="var(--color-hairline)" />
        ))}

        <text x={PAD.left} y={20} className="fill-ink font-mono" fontSize={15}>
          {usdWhole(fullAudit.baseline)} → {usdWhole(fullAudit.final)}
        </text>
        <text x={W - PAD.right} y={20} textAnchor="end" className="fill-redline font-mono" fontSize={11}>
          −{usdWhole(saving)}/mo
        </text>

        <g clipPath="url(#pulse-reveal)">
          <path d={area} fill="url(#pulse-fill)" />
          <path d={path} fill="none" stroke="var(--color-ink)" strokeWidth={1.5} strokeLinejoin="round" />
        </g>

        {/* Each stage's label appears as the scan line reaches it. */}
        {levels.map((value, index) => {
          const step = index === 0 ? null : fullAudit.steps[index - 1];
          return (
            <m.g
              key={index}
              initial={{ opacity: reduce ? 1 : 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: labelDelay(index - 1), duration: reduce ? 0 : 0.2 }}
            >
              <text x={x(index) + 4} y={H - 10} className="fill-ink-soft font-mono" fontSize={10}>
                {step ? SHORT[step.lever] : "Today"}
              </text>
              {step && step.saving > 0 && (
                <text x={x(index) + 4} y={Math.max(y(value) - 6, PAD.top - 4)} className="fill-redline font-mono" fontSize={10}>
                  −{usdWhole(step.saving)}
                </text>
              )}
            </m.g>
          );
        })}

        {/* The scan line itself, gone once it has crossed. */}
        {!reduce && (
          <m.g
            aria-hidden="true"
            initial={{ x: 0, opacity: 1 }}
            animate={{ x: W, opacity: [1, 1, 0] }}
            transition={{ x: sweep, opacity: { duration: SWEEP, times: [0, 0.92, 1] } }}
          >
            <rect x={-24} y={PAD.top - 8} width={24} height={innerH + 8} fill="url(#pulse-trail)" />
            <line x1={0} x2={0} y1={PAD.top - 8} y2={PAD.top + innerH} stroke="var(--color-redline)" strokeWidth={1} />
          </m.g>
        )}
        <defs>
          <linearGradient id="pulse-trail" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--color-redline)" stopOpacity="0" />
            <stop offset="100%" stopColor="var(--color-redline)" stopOpacity="0.16" />
          </linearGradient>
        </defs>
      </svg>

      <p className="border-t border-hairline px-4 py-2 text-xs text-ink-soft">
        Invented volumes, real list prices, priced by the same engine as your audit.
      </p>
    </figure>
  );
}
