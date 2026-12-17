"use client";

import Link from "next/link";
import { useSampleAudit } from "./SampleAuditContext";
import { usd, usdWhole } from "./money";

/** The double-ruled totals at the foot of the sample invoice. Follows the strategy toggles above. */
export function InvoiceTotals() {
  const { audit, scenario } = useSampleAudit();
  const monthly = audit.baseline - audit.final;
  const rows = [
    ["Baseline, per month", usd(audit.baseline)],
    ["Redlined, per month", usd(audit.final)],
    ["Saving, per month", usd(monthly)],
  ] as const;

  return (
    <div>
      <p className="text-sm text-ink-soft">Sample estimate · {scenario.title} · strategies as toggled above</p>
      <dl className="mt-3 border-t border-ink font-mono">
        {rows.map(([term, value]) => (
          <div key={term} className="flex justify-between gap-4 border-b border-rule py-2.5 text-sm">
            <dt className="font-sans">{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-4 border-b-[3px] border-ink py-3">
          <dt className="font-sans font-semibold">Estimated annual savings</dt>
          <dd className="text-2xl font-semibold sm:text-3xl">{usdWhole(monthly * 12)}</dd>
        </div>
      </dl>
      <Link
        href="/workload"
        className="mt-6 inline-flex min-h-11 items-center rounded-sm border border-ink px-5 font-medium hover:bg-ink hover:text-paper"
      >
        Run your own audit →
      </Link>
    </div>
  );
}
