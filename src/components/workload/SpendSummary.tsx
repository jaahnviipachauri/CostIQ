import type { CostBreakdown } from "@/lib/engine/price";
import { formatCompact, formatUsd, formatUsdPrecise } from "@/lib/format";

export interface CostRow {
  id: string;
  name: string;
  modelName: string;
  requestsPerMonth: number;
  cost: CostBreakdown;
}

interface SpendSummaryProps {
  rows: CostRow[] | null;
  /** Fields that need fixing before the totals can update. Zero before the first calculation. */
  pendingFixes: number;
}

export function totals(rows: CostRow[]) {
  const sum = (pick: (row: CostRow) => number) => rows.reduce((total, row) => total + pick(row), 0);
  const monthlyCost = sum((row) => row.cost.monthlyCost);
  const requests = sum((row) => row.requestsPerMonth);
  return {
    monthlyCost,
    annualCost: monthlyCost * 12,
    costPerRequest: monthlyCost / requests,
    inputCost: sum((row) => row.cost.inputCost),
    outputCost: sum((row) => row.cost.outputCost),
    storageCost: sum((row) => row.cost.storageCost),
    inputTokens: sum((row) => row.cost.monthlyInputTokens),
    outputTokens: sum((row) => row.cost.monthlyOutputTokens),
  };
}

function Metric({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-md border border-line bg-bg-raised p-3">
      <dt className="text-sm text-text-soft">{label}</dt>
      <dd className="mt-1 font-mono text-lg tracking-tight">{value}</dd>
      {note && <dd className="text-xs text-text-soft">{note}</dd>}
    </div>
  );
}

export function SpendSummary({ rows, pendingFixes }: SpendSummaryProps) {
  const all = rows ? totals(rows) : null;
  return (
    <section aria-labelledby="spend-title" className="rounded-lg border border-line bg-surface p-5 sm:p-6">
      <h2 id="spend-title" className="font-medium">Your current spend</h2>
      <div aria-live="polite">
        {all && rows ? (
          <>
            <p className="mt-4 font-mono text-4xl font-semibold tracking-tight">{formatUsd(all.monthlyCost)}</p>
            <p className="mt-1 text-text-soft">a month at today&rsquo;s prices</p>
            <dl className="mt-5 grid grid-cols-2 gap-2">
              <Metric label="A year" value={formatUsd(all.annualCost)} note="Monthly × 12" />
              <Metric label="Per request" value={formatUsdPrecise(all.costPerRequest)} note="Average" />
              <Metric label="Input cost" value={formatUsd(all.inputCost)} note={`${formatCompact(all.inputTokens)} tokens`} />
              <Metric label="Output cost" value={formatUsd(all.outputCost)} note={`${formatCompact(all.outputTokens)} tokens`} />
            </dl>
            {all.storageCost > 0 && (
              <p className="mt-3 text-sm text-text-soft">Includes {formatUsd(all.storageCost)} of cache storage.</p>
            )}
            {rows.length > 1 && (
              <ul className="mt-5 border-t border-line">
                {rows.map((row) => (
                  <li key={row.id} className="flex justify-between gap-4 border-b border-line py-3 text-[0.9375rem]">
                    <span className="min-w-0 break-words">
                      {row.name}
                      <span className="block text-sm text-text-soft">{row.modelName}</span>
                    </span>
                    <span className="font-mono">{formatUsd(row.cost.monthlyCost)}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 text-sm leading-relaxed text-text-soft">
              List prices, with caching and batch discounts only where you said you use them.
            </p>
            <a
              href="#results-title"
              className="mt-3 inline-block text-[0.9375rem] font-medium underline decoration-hairline underline-offset-4 hover:decoration-ink"
            >
              See where you could spend less
            </a>
          </>
        ) : pendingFixes > 0 ? (
          <p className="mt-3 leading-relaxed text-warning">
            Fix the {pendingFixes === 1 ? "highlighted field" : `${pendingFixes} highlighted fields`} and the totals update
            straight away.
          </p>
        ) : (
          <p className="mt-3 leading-relaxed text-text-soft">
            Describe your workload or fill in the form, then choose Calculate costs. Your monthly and yearly cost appears
            here and updates as you edit.
          </p>
        )}
      </div>
    </section>
  );
}
