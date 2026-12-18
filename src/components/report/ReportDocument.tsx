import { InvoiceSection, InvoiceSheet } from "@/components/invoice/InvoiceSheet";
import { BrandMark } from "@/components/brand/BrandMark";
import { BRAND } from "@/lib/brand";
import { formatCompact, formatDate, formatUsd, formatUsdPrecise, formatWhole } from "@/lib/format";
import { reportReference } from "@/lib/report/id";
import type { PublicReport } from "@/lib/report/snapshot";

const percent = (share: number) => `${Math.round(share * 100)}%`;
const reportDate = (iso: string) => formatDate(iso.slice(0, 10));

function Figure({ label, value, note, strong = false }: { label: string; value: string; note: string; strong?: boolean }) {
  return (
    <div className="border-t border-ink pt-3">
      <dt className="font-mono text-xs text-ink-soft">{label}</dt>
      <dd className={`mt-1 font-mono tabular-nums ${strong ? "text-3xl font-semibold text-redline sm:text-4xl" : "text-2xl sm:text-3xl"}`}>{value}</dd>
      <dd className="mt-1 text-sm text-ink-soft">{note}</dd>
    </div>
  );
}

function Header({ report }: { report: PublicReport }) {
  const meta: [string, string][] = [
    ["Reference", reportReference(report.id)],
    ["Generated", reportDate(report.createdAt)],
    ["Prices as of", formatDate(report.catalogVersion)],
    ["Scenario", report.scenario.label],
  ];
  return (
    <header className="px-5 pt-8 sm:px-10 sm:pt-10">
      <div className="flex items-center gap-2.5">
        <BrandMark className="size-5" />
        <span className="text-[0.9375rem] font-semibold uppercase tracking-[0.02em]">{BRAND.name}</span>
        <span className="ml-auto font-mono text-xs text-ink-soft">LLM cost optimisation report</span>
      </div>
      <div className="mt-5 border-y-[3px] border-double border-ink py-2">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-1 font-mono text-[0.6875rem] sm:flex sm:flex-wrap sm:justify-between">
          {meta.map(([term, value]) => (
            <div key={term} className="flex gap-1.5">
              <dt className="text-ink-soft">{term}:</dt>
              <dd className="font-medium whitespace-nowrap">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <h1 className="mt-8 font-serif text-[2.25rem] leading-[1.08] tracking-[-0.01em] sm:text-[3rem]">
        Cost report for {report.workloadName}
      </h1>
      <p className="mt-3 mb-8 text-lg text-ink-soft">Currently running on {report.currentModel}.</p>
    </header>
  );
}

function ExecutiveSummary({ report }: { report: PublicReport }) {
  const { totals } = report;
  const saves = totals.monthlySaving > 0.005;
  return (
    <InvoiceSection id="summary" code="B · Executive summary" title={saves ? `About ${formatUsd(totals.annualSaving)} a year could come off this bill` : "No saving with these settings"}>
      <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        <Figure label="Current monthly spend" value={formatUsd(totals.monthly)} note="At published list prices" />
        <Figure label="Projected annual spend" value={formatUsd(totals.annual)} note="Monthly × 12" />
        <Figure label="Optimised monthly spend" value={formatUsd(totals.optimisedMonthly)} note={`${report.scenario.label} scenario, estimated`} />
        <Figure
          label="Estimated annual savings"
          value={formatUsd(totals.annualSaving)}
          note={saves ? `${percent(totals.savingShare)} of the current bill` : "Nothing to save with these settings"}
          strong
        />
      </dl>
      <p className="mt-6 max-w-3xl text-[0.9375rem] leading-relaxed text-ink-soft">
        Savings are estimates from published prices, public benchmarks and the assumptions listed in section H. They are not guaranteed: test any
        change on your own traffic before relying on it.
        {report.skippedLines > 0 && ` ${report.skippedLines === 1 ? "One workload" : `${report.skippedLines} workloads`} could not be priced and ${report.skippedLines === 1 ? "is" : "are"} left out.`}
      </p>
    </InvoiceSection>
  );
}

function WorkloadProfile({ report }: { report: PublicReport }) {
  return (
    <InvoiceSection id="profile" code="C · Workload profile" title="What was analysed">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-[0.9375rem]">
          <caption className="sr-only">Workload profile</caption>
          <thead className="font-mono text-xs text-ink-soft">
            <tr className="border-b border-ink">
              <th scope="col" className="py-2 pr-4 font-normal">Workload</th>
              <th scope="col" className="py-2 pr-4 font-normal">Category</th>
              <th scope="col" className="py-2 pr-4 font-normal">Current model</th>
              <th scope="col" className="py-2 pr-4 text-right font-normal">Requests a month</th>
              <th scope="col" className="py-2 pr-4 text-right font-normal">Avg input</th>
              <th scope="col" className="py-2 pr-4 text-right font-normal">Avg output</th>
              <th scope="col" className="py-2 font-normal">Quality</th>
            </tr>
          </thead>
          <tbody>
            {report.lines.map((line) => (
              <tr key={line.ref} className="border-b border-hairline align-top">
                <th scope="row" className="py-3 pr-4 font-medium">
                  <span className="mr-2 font-mono text-xs text-ink-soft">{line.ref}</span>
                  {line.name}
                </th>
                <td className="py-3 pr-4">{line.task}</td>
                <td className="py-3 pr-4">
                  {line.provider} {line.model}
                  {(line.usesCaching || line.usesBatch) && (
                    <span className="block text-sm text-ink-soft">
                      Already uses {[line.usesCaching && "caching", line.usesBatch && "batch"].filter(Boolean).join(" and ")}
                    </span>
                  )}
                </td>
                <td className="py-3 pr-4 text-right font-mono tabular-nums">{formatWhole(line.requestsPerMonth)}</td>
                <td className="py-3 pr-4 text-right font-mono tabular-nums">{formatWhole(line.inputTokens)}</td>
                <td className="py-3 pr-4 text-right font-mono tabular-nums">{formatWhole(line.outputTokens)}</td>
                <td className="py-3">{line.quality}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-ink-soft">Token counts are averages per request.</p>
    </InvoiceSection>
  );
}

function SpendBreakdown({ report }: { report: PublicReport }) {
  const { totals } = report;
  const rows: [string, (line: PublicReport["lines"][number]) => string, string][] = [
    ["Input tokens", (line) => formatUsd(line.cost.inputCost), formatUsd(totals.inputCost)],
    ["Output tokens", (line) => formatUsd(line.cost.outputCost), formatUsd(totals.outputCost)],
    ...(totals.storageCost > 0
      ? [["Cache storage", (line: PublicReport["lines"][number]) => formatUsd(line.cost.storageCost), formatUsd(totals.storageCost)] as [string, (line: PublicReport["lines"][number]) => string, string]]
      : []),
    ["Monthly total", (line) => formatUsd(line.cost.monthly), formatUsd(totals.monthly)],
    ["Annual projection", (line) => formatUsd(line.cost.annual), formatUsd(totals.annual)],
    ["Cost per request", (line) => formatUsdPrecise(line.cost.perRequest), formatUsdPrecise(totals.perRequest)],
  ];
  const many = report.lines.length > 1;
  return (
    <InvoiceSection id="spend" code="D · Current spending" title="Where the money goes today">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] text-left text-[0.9375rem]">
          <caption className="sr-only">Current spending breakdown</caption>
          <thead className="font-mono text-xs text-ink-soft">
            <tr className="border-b border-ink">
              <th scope="col" className="py-2 pr-4 font-normal">Item</th>
              {many && report.lines.map((line) => (
                <th key={line.ref} scope="col" className="py-2 pr-4 text-right font-normal">{line.ref}</th>
              ))}
              <th scope="col" className="py-2 text-right font-normal">{many ? "Total" : "Amount"}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, perLine, total]) => (
              <tr key={label} className={`border-b ${label === "Monthly total" ? "border-ink font-semibold" : "border-hairline"}`}>
                <th scope="row" className="py-2.5 pr-4 font-normal">{label}</th>
                {many && report.lines.map((line) => (
                  <td key={line.ref} className="py-2.5 pr-4 text-right font-mono tabular-nums">{perLine(line)}</td>
                ))}
                <td className="py-2.5 text-right font-mono tabular-nums">{total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-ink-soft">
        {formatCompact(totals.requestsPerMonth)} requests a month. Cost per request is the monthly total divided by requests.
      </p>
    </InvoiceSection>
  );
}

function ModelComparison({ report }: { report: PublicReport }) {
  return (
    <InvoiceSection id="models" code="E · Model comparison" title="Your model against cheaper alternatives">
      <div className="space-y-10">
        {report.lines.map((line) => (
          <div key={line.ref}>
            <h3 className="font-medium">
              <span className="mr-2 font-mono text-xs text-ink-soft">{line.ref}</span>
              {line.name} · {line.task}
            </h3>
            {line.comparison.length === 1 ? (
              <p className="mt-2 text-[0.9375rem] text-ink-soft">
                No cheaper model has published benchmark evidence inside the &ldquo;{line.quality}&rdquo; setting, so none is recommended.
              </p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-[0.9375rem]">
                  <caption className="sr-only">Models compared for {line.name}</caption>
                  <thead className="font-mono text-xs text-ink-soft">
                    <tr className="border-b border-ink">
                      <th scope="col" className="py-2 pr-4 font-normal">Model</th>
                      <th scope="col" className="py-2 pr-4 text-right font-normal">Monthly</th>
                      <th scope="col" className="py-2 pr-4 text-right font-normal">Annual</th>
                      <th scope="col" className="py-2 pr-4 text-right font-normal">Saves a month</th>
                      <th scope="col" className="py-2 pr-4 text-right font-normal">Saving</th>
                      <th scope="col" className="py-2 font-normal">Suitability and evidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {line.comparison.map((row) => (
                      <tr key={`${row.provider}-${row.name}`} className={`border-b border-hairline align-top ${row.current ? "bg-recessed" : ""}`}>
                        <th scope="row" className="py-2.5 pr-4 font-medium">
                          {row.provider} {row.name}
                        </th>
                        <td className="py-2.5 pr-4 text-right font-mono tabular-nums">{formatUsd(row.monthlyCost)}</td>
                        <td className="py-2.5 pr-4 text-right font-mono tabular-nums">{formatUsd(row.annualCost)}</td>
                        <td className="py-2.5 pr-4 text-right font-mono tabular-nums">{row.current ? "–" : formatUsd(row.monthlySaving)}</td>
                        <td className="py-2.5 pr-4 text-right font-mono tabular-nums">{row.current ? "–" : percent(row.savingShare)}</td>
                        <td className="py-2.5 text-sm">
                          {row.suitability}
                          {!row.current && (
                            <span className="mt-0.5 block text-ink-soft">
                              {row.confidence === "benchmark-match" ? "Evidence: benchmark match" : "Evidence: provisional"} · needs your own test
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
      </div>
    </InvoiceSection>
  );
}

function Opportunities({ report }: { report: PublicReport }) {
  return (
    <InvoiceSection id="opportunities" code="F · Optimisation opportunities" title="What each strategy is worth here">
      <ol className="divide-y divide-hairline border-y border-ink">
        {report.strategies.map((item) => {
          const applies = item.monthlySaving > 0.005;
          return (
            <li key={item.id} className="grid gap-4 py-6 md:grid-cols-[1fr_12rem]">
              <div>
                <h3 className="font-serif text-xl">{item.title}</h3>
                <p className="mt-2 max-w-2xl text-[0.9375rem] leading-relaxed">{item.description}</p>
                <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[9rem_1fr]">
                  <dt className="text-ink-soft">For each workload</dt>
                  <dd>
                    <ul className="space-y-1">
                      {item.notes.map((note) => (
                        <li key={note}>{note}</li>
                      ))}
                    </ul>
                  </dd>
                  <dt className="text-ink-soft">Complexity</dt>
                  <dd>{item.difficulty}</dd>
                  <dt className="text-ink-soft">Evidence</dt>
                  <dd>{item.evidence}</dd>
                  <dt className="text-ink-soft">Rests on</dt>
                  <dd>{item.basis}</dd>
                </dl>
              </div>
              <div className="md:text-right">
                <p className="font-mono text-xs text-ink-soft">Estimated saving</p>
                <p className={`mt-1 font-mono text-2xl tabular-nums ${applies ? "" : "text-ink-soft"}`}>{applies ? formatUsd(item.monthlySaving) : "$0"}</p>
                <p className="text-sm text-ink-soft">{applies ? `a month · ${formatUsd(item.annualSaving)} a year` : "Not applied"}</p>
              </div>
            </li>
          );
        })}
        <li className="py-6">
          <h3 className="font-serif text-xl">Capacity optimisation</h3>
          <p className="mt-2 max-w-2xl text-[0.9375rem] leading-relaxed text-ink-soft">{report.capacityNote}</p>
        </li>
      </ol>
      <p className="mt-4 text-sm text-ink-soft">
        Savings are applied in order (model, routing, caching, batch, tokens), and each is what it adds on top of the ones before it, so they add up to the
        total without counting anything twice.
      </p>
    </InvoiceSection>
  );
}

function Scenarios({ report }: { report: PublicReport }) {
  const current = report.totals.monthly;
  return (
    <InvoiceSection id="scenarios" code="G · Scenario comparison" title="Three levels of ambition">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-[0.9375rem]">
          <caption className="sr-only">Projected spend by scenario</caption>
          <thead className="font-mono text-xs text-ink-soft">
            <tr className="border-b border-ink">
              <th scope="col" className="py-2 pr-4 font-normal">Scenario</th>
              <th scope="col" className="py-2 pr-4 font-normal">Monthly spend against today</th>
              <th scope="col" className="py-2 pr-4 text-right font-normal">Monthly</th>
              <th scope="col" className="py-2 pr-4 text-right font-normal">Annual</th>
              <th scope="col" className="py-2 text-right font-normal">Saves a year</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-hairline">
              <th scope="row" className="py-3 pr-4 font-medium">Today</th>
              <td className="py-3 pr-4">
                <div aria-hidden="true" className="h-3 w-full bg-ink" />
              </td>
              <td className="py-3 pr-4 text-right font-mono tabular-nums">{formatUsd(current)}</td>
              <td className="py-3 pr-4 text-right font-mono tabular-nums">{formatUsd(current * 12)}</td>
              <td className="py-3 text-right font-mono tabular-nums">–</td>
            </tr>
            {report.scenarios.map((item) => (
              <tr key={item.id} className="border-b border-hairline">
                <th scope="row" className="py-3 pr-4 font-medium">
                  {item.label}
                  {report.scenario.id === item.id && <span className="ml-2 font-mono text-xs font-normal text-ink-soft">(shown above)</span>}
                </th>
                <td className="py-3 pr-4">
                  <div aria-hidden="true" className="flex h-3 w-full">
                    <div className="h-full bg-ink-soft" style={{ width: `${current > 0 ? Math.max(0, Math.min(100, (item.optimisedMonthly / current) * 100)) : 0}%` }} />
                    <div className="h-full flex-1 border border-dashed border-redline" />
                  </div>
                </td>
                <td className="py-3 pr-4 text-right font-mono tabular-nums">{formatUsd(item.optimisedMonthly)}</td>
                <td className="py-3 pr-4 text-right font-mono tabular-nums">{formatUsd(item.optimisedAnnual)}</td>
                <td className="py-3 text-right font-mono tabular-nums">
                  {formatUsd(item.annualSaving)} <span className="text-ink-soft">({percent(item.savingShare)})</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-ink-soft">The solid bar is what would remain; the dashed red part is the estimated saving.</p>
      <dl className="mt-6 space-y-3 text-[0.9375rem]">
        {report.scenarios.map((item) => (
          <div key={item.id}>
            <dt className="font-medium">{item.label}</dt>
            <dd className="text-ink-soft">{item.summary}</dd>
          </div>
        ))}
      </dl>
    </InvoiceSection>
  );
}

function Methodology({ report }: { report: PublicReport }) {
  const { assumptions } = report.scenario;
  return (
    <InvoiceSection id="methodology" code="H · Assumptions and methodology" title="How these figures were made">
      <div className="grid gap-8 text-[0.9375rem] leading-relaxed md:grid-cols-2">
        <div className="space-y-4">
          <div>
            <h3 className="font-medium">Calculation</h3>
            <p className="mt-1 text-ink-soft">
              Monthly cost is requests × (input tokens × input price + output tokens × output price), using each provider&rsquo;s published price per
              million tokens, with cache and batch prices only where you already use them. Strategies are applied one after another and the whole
              configuration is re-priced after each.
            </p>
          </div>
          <div>
            <h3 className="font-medium">Assumptions in the {report.scenario.label.toLowerCase()} scenario</h3>
            <ul className="mt-1 list-disc pl-5 text-ink-soft">
              <li>
                Model switch:{" "}
                {assumptions.switchTo === "benchmark-match"
                  ? "only to a model that scores at least as well on the task's benchmark"
                  : "to the cheapest model your quality setting allows"}
              </li>
              <li>Requests routed to a smaller model: {percent(assumptions.routedShare)}</li>
              <li>Input tokens trimmed: {percent(assumptions.inputTrim)}</li>
              <li>Output tokens trimmed: {percent(assumptions.outputTrim)}</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium">What is estimated, and what needs testing</h3>
            <p className="mt-1 text-ink-soft">
              Every saving here is an estimate. Caching and batch savings rest on published prices and your stated shares. Model switches rest on public
              benchmarks, which are not your prompts: test any new model on a sample of real requests first. Routing and token trims are assumptions to
              measure on your own traffic. Nothing in this report is a guarantee.
            </p>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <h3 className="font-medium">Benchmarks used</h3>
            <ul className="mt-1 space-y-1 text-ink-soft">
              {report.benchmarks.map((item) => (
                <li key={item.task}>
                  {item.task}:{" "}
                  <a href={item.url} className="underline underline-offset-2" rel="noreferrer" target="_blank">
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-1 text-sm text-ink-soft">A benchmark measures general ability on public tasks. It cannot say how a model handles your prompts.</p>
          </div>
          <div>
            <h3 className="font-medium">Pricing sources</h3>
            <p className="mt-1 text-sm text-ink-soft">
              Price catalogue of {formatDate(report.catalogVersion)}. Each page below was read on the date shown. Prices change; this report keeps the
              figures from the day it was made.
            </p>
            <ul className="mt-2 space-y-1 text-sm">
              {report.sources.map((source) => (
                <li key={`${source.label}-${source.url}`}>
                  <a href={source.url} className="underline underline-offset-2" rel="noreferrer" target="_blank">
                    {source.label}
                  </a>
                  <span className="text-ink-soft">, read {formatDate(source.checkedOn)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </InvoiceSection>
  );
}

function FinalRecommendation({ report }: { report: PublicReport }) {
  return (
    <InvoiceSection id="recommendation" code="I · Recommendation" title="Where to start">
      <ol className="max-w-3xl list-decimal space-y-3 pl-5 text-[1.0625rem] leading-relaxed marker:font-mono marker:text-sm marker:text-ink-soft">
        {report.recommendations.map((item) => (
          <li key={item} className="pl-1">{item}</li>
        ))}
      </ol>
    </InvoiceSection>
  );
}

/** The whole report, drawn only from the stored snapshot. The header is section A. */
export function ReportDocument({ report }: { report: PublicReport }) {
  return (
    <InvoiceSheet>
      <article aria-label={`${BRAND.name} report ${reportReference(report.id)}`}>
        <Header report={report} />
        <ExecutiveSummary report={report} />
        <WorkloadProfile report={report} />
        <SpendBreakdown report={report} />
        <ModelComparison report={report} />
        <Opportunities report={report} />
        <Scenarios report={report} />
        <Methodology report={report} />
        <FinalRecommendation report={report} />
        <footer className="border-t-[3px] border-double border-ink px-5 py-6 font-mono text-xs text-ink-soft sm:px-10">
          {BRAND.name} by Meterline · Report {reportReference(report.id)} · Generated {reportDate(report.createdAt)} · A snapshot: later price changes do
          not alter it.
        </footer>
      </article>
    </InvoiceSheet>
  );
}
