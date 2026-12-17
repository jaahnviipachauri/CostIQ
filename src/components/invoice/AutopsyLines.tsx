"use client";

import type { LeverId } from "@/lib/sample-table";
import { Reprint } from "@/components/motion/Reprint";
import { MarginNote, PenRow, RedlineAnnotation } from "./RedlineAnnotation";
import { useSampleAudit } from "./SampleAuditContext";
import { num, pct, usd } from "./money";

/** The bloated lines of the sample bill, each marked up in red pen with a note in the margin. */
export function AutopsyLines() {
  const { scenario, fullAudit } = useSampleAudit();
  const saving = (lever: LeverId) => fullAudit.steps.find((step) => step.lever === lever)?.saving ?? 0;
  const prefixTokens = Math.round(scenario.inputTokens * scenario.repeatedPrefixShare);
  const modelStep = fullAudit.steps.find((step) => step.lever === "model");

  const rows = [
    {
      lever: "model" as const,
      line: (
        <>
          <RedlineAnnotation kind="strike">{scenario.baselineModel.name} on every request</RedlineAnnotation>{" "}
          <span className="font-semibold">→ {scenario.switchToName}</span>
          {modelStep && <span className="font-semibold"> {usd(modelStep.after)}</span>}
        </>
      ),
      note: `A cheaper model in the same family, priced on the same ${num(scenario.requestsPerMonth)} requests.`,
    },
    {
      lever: "routing" as const,
      line: <>All {num(scenario.requestsPerMonth)} requests on one model</>,
      note: `${pct(scenario.routedShare)} of these are simple enough for ${scenario.routeToName}.`,
    },
    {
      lever: "caching" as const,
      line: (
        <RedlineAnnotation kind="oval">
          {num(scenario.inputTokens)} input tokens · 0% cached
        </RedlineAnnotation>
      ),
      arrow: true,
      note: `Paying full rate to resend the same ${num(prefixTokens)}-token prefix ${num(scenario.requestsPerMonth)} times.`,
    },
    {
      lever: "batch" as const,
      line: <>Every request answered immediately</>,
      note: `${pct(scenario.batchableShare)} could wait 24 hours at batch prices.`,
    },
  ];

  return (
    <ol className="border-t border-ink">
      {rows.map((row, index) => (
        <PenRow key={row.lever} className="grid gap-x-6 gap-y-1 border-b border-rule py-4 sm:grid-cols-[2.5rem_minmax(0,1fr)_8.5rem] md:grid-cols-[2.5rem_minmax(0,1fr)_14rem_8.5rem]">
          <span className="font-mono text-xs text-ink-soft">{String(index + 1).padStart(2, "0")}</span>
          <p className="font-mono text-sm leading-relaxed">{row.line}</p>
          <MarginNote arrow={"arrow" in row} className="sm:col-start-2 md:col-start-3 md:row-start-1">
            {row.note}
          </MarginNote>
          <p className="whitespace-nowrap font-mono text-sm text-redline sm:col-start-3 sm:row-start-1 sm:text-right md:col-start-4">
            <span className="sr-only">Overspend </span><Reprint row={4 + index} value={`−${usd(saving(row.lever))}`} />
            <span className="text-ink-soft"> /mo</span>
          </p>
        </PenRow>
      ))}
    </ol>
  );
}
