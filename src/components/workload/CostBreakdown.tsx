import { formatUsd, formatUsdPrecise, formatWhole } from "@/lib/format";
import type { CostRow } from "./SpendSummary";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line py-2 last:border-b-0">
      <dt className="text-sm text-text-soft">{label}</dt>
      <dd className="text-right font-mono text-[0.9375rem]">{value}</dd>
    </div>
  );
}

/** One card per workload with every step of the calculation, so each total can be checked by hand. */
export function CostBreakdown({ rows }: { rows: CostRow[] }) {
  return (
    <section aria-labelledby="breakdown-title" className="space-y-4">
      <div>
        <h2 id="breakdown-title" className="text-xl font-semibold tracking-tight">How we worked it out</h2>
        <p className="mt-1 max-w-prose text-[0.9375rem] leading-relaxed text-text-soft">
          Monthly tokens are requests × tokens per request. Each cost is monthly tokens ÷ 1,000,000 × the model&rsquo;s
          price per million tokens. A month is 30 days.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((row) => (
          <article key={row.id} aria-label={`${row.name} breakdown`} className="rounded-lg border border-line bg-bg-raised p-5">
            <h3 className="font-medium">{row.name}</h3>
            <p className="text-sm text-text-soft">{row.modelName}</p>
            <dl className="mt-3">
              <Row label="Requests a month" value={formatWhole(row.requestsPerMonth)} />
              <Row label="Input tokens a month" value={formatWhole(row.cost.monthlyInputTokens)} />
              <Row label="Output tokens a month" value={formatWhole(row.cost.monthlyOutputTokens)} />
              <Row label="Input cost" value={formatUsdPrecise(row.cost.inputCost)} />
              <Row label="Output cost" value={formatUsdPrecise(row.cost.outputCost)} />
              {row.cost.storageCost > 0 && <Row label="Cache storage" value={formatUsdPrecise(row.cost.storageCost)} />}
              <Row label="Monthly total" value={formatUsdPrecise(row.cost.monthlyCost)} />
              <Row label="Yearly total" value={formatUsd(row.cost.annualCost)} />
              <Row label="Per request" value={formatUsdPrecise(row.cost.costPerRequest)} />
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}
