"use client";

import { useMemo, useState } from "react";
import { formatUsd, formatUsdPrecise } from "@/lib/format";
import {
  compareModels,
  type ComparisonRow,
  type Suitability,
} from "@/lib/optimise/compare";
import { recommend, type Recommendation } from "@/lib/optimise/recommend";
import type { OptimiseCatalogue } from "@/lib/optimise/types";
import { QUALITY_NAMES, TASK_NAMES } from "@/lib/workload/limits";
import type { WorkloadLine } from "@/lib/workload/schema";

const SUITABILITY_NAMES: Record<Suitability, string> = {
  current: "Your model",
  "fits-quality": "Within your quality setting",
  "below-quality": "Below your quality setting",
  "not-recommended": "Not recommended: no usable evidence",
  "too-long": "Request too long for it",
};
const TIER_NAMES = { 1: "Frontier", 2: "Capable", 3: "Basic" } as const;

type Show = "fits" | "all";

function RecommendationCard({
  item,
  rank,
}: {
  item: Recommendation;
  rank: number;
}) {
  return (
    <li className="flex flex-col border-t-2 border-ink bg-paper px-5 py-4 transition-[box-shadow,transform] duration-200 ease-out hover:shadow-lift motion-safe:hover:-translate-y-0.5">
      <p className="font-mono text-xs text-ink-soft">Option {rank}</p>
      <h5 className="mt-1 font-medium">
        {item.model.provider} {item.model.name}
      </h5>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        <div>
          <dt className="text-ink-soft">Monthly cost</dt>
          <dd className="font-mono tabular-nums">
            {formatUsd(item.monthlyCost)}
          </dd>
        </div>
        <div>
          <dt className="text-ink-soft">Saves a month</dt>
          <dd className="font-mono tabular-nums text-redline">
            {formatUsd(item.monthlySaving)} (
            {Math.round(item.savingShare * 100)}%)
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="text-ink-soft">Saves a year</dt>
          <dd className="font-mono tabular-nums">
            {formatUsd(item.annualSaving)}
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-[0.9375rem] leading-relaxed">{item.why}</p>
      {item.tradeOffs.length > 0 && (
        <div className="mt-3">
          <p className="font-mono text-xs text-ink-soft">Trade-offs</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
            {item.tradeOffs.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-auto pt-3 text-sm">
        <span
          className={`inline-block rounded-sm border px-2 py-0.5 font-mono text-xs ${item.confidence === "provisional" ? "border-advisory-ink/50 bg-advisory text-advisory-ink" : "border-ink/60"}`}
        >
          {item.confidence === "provisional"
            ? "Provisional"
            : "Benchmark match"}
        </span>{" "}
        <a
          href={item.sourceUrl}
          className="text-ink-soft underline underline-offset-4 hover:text-ink"
        >
          {item.evidence}
        </a>
      </p>
      <p className="mt-2 text-sm text-ink-soft">
        Test it on a sample of your real prompts before switching.
      </p>
    </li>
  );
}

function Row({ row }: { row: ComparisonRow }) {
  const current = row.suitability === "current";
  const tier = row.placement?.recommendable
    ? TIER_NAMES[row.placement.tier]
    : null;
  return (
    <tr className={`border-b border-rule transition-colors duration-150 ${current ? "bg-recessed" : "hover:bg-recessed/50"}`}>
      <th scope="row" className="py-2.5 pr-4 text-left font-normal">
        <span className={current ? "font-medium" : ""}>{row.model.name}</span>
        <span className="block text-xs text-ink-soft">
          {row.model.provider}
        </span>
      </th>
      <td className="py-2.5 pr-4 text-right font-mono tabular-nums">
        {formatUsd(row.monthlyCost)}
      </td>
      <td className="py-2.5 pr-4 text-right font-mono tabular-nums">
        {formatUsdPrecise(row.costPerRequest)}
      </td>
      <td
        className={`py-2.5 pr-4 text-right font-mono tabular-nums ${row.monthlySaving > 0.005 ? "text-redline" : ""}`}
      >
        {current
          ? "—"
          : row.monthlySaving >= 0
            ? formatUsd(row.monthlySaving)
            : `+${formatUsd(-row.monthlySaving)} more`}
      </td>
      <td className="py-2.5 pr-4 text-right font-mono tabular-nums">
        {current ? "—" : `${Math.round(row.savingShare * 100)}%`}
      </td>
      <td className="py-2.5 text-sm">
        {SUITABILITY_NAMES[row.suitability]}
        {tier && (
          <span className="block text-xs text-ink-soft">{tier} tier</span>
        )}
      </td>
    </tr>
  );
}

/** Section C: the top suggestions for one workload, then every model priced on it, with filters. */
export function ModelComparison({
  lines,
  names,
  catalogue,
}: {
  lines: readonly WorkloadLine[];
  names: Record<string, string>;
  catalogue: OptimiseCatalogue;
}) {
  const [lineId, setLineId] = useState(lines[0]!.id);
  const [provider, setProvider] = useState("all");
  const [show, setShow] = useState<Show>("fits");
  const line = lines.find((item) => item.id === lineId) ?? lines[0]!;

  const comparison = useMemo(
    () => compareModels(line, catalogue),
    [line, catalogue],
  );
  const suggestions = useMemo(
    () => recommend(line, catalogue),
    [line, catalogue],
  );
  const providers = useMemo(
    () => [...new Set(catalogue.models.map((model) => model.provider))].sort(),
    [catalogue],
  );

  if (!comparison.ok || !suggestions.ok) {
    return (
      <section aria-labelledby="comparison-title">
        <h3 id="comparison-title" className="font-serif text-2xl">
          Model comparison
        </h3>
        <p className="mt-2 text-ink-soft">
          This workload could not be priced, so there is nothing to compare.
        </p>
      </section>
    );
  }

  const visible = comparison.rows.filter(
    (row) =>
      (provider === "all" || row.model.provider === provider) &&
      (show === "all" || row.suitability === "fits-quality"),
  );

  return (
    <section aria-labelledby="comparison-title" className="space-y-6">
      <div>
        <h3 id="comparison-title" className="font-serif text-2xl">
          Model comparison
        </h3>
        <p className="mt-1 max-w-3xl text-[0.9375rem] text-ink-soft">
          Every model priced on{" "}
          {lines.length > 1 ? "the workload you pick" : "your workload"}, with
          the caching and batch you use today. Task: {TASK_NAMES[line.task]}.
          Quality: {QUALITY_NAMES[line.quality]}.
        </p>
        {lines.length > 1 && (
          <div className="mt-3">
            <label htmlFor="comparison-line" className="mr-2 text-sm">
              Workload
            </label>
            <select
              id="comparison-line"
              value={line.id}
              onChange={(event) => setLineId(event.target.value)}
              className="rounded-sm border border-control bg-paper px-2.5 py-2 text-sm"
            >
              {lines.map((item) => (
                <option key={item.id} value={item.id}>
                  {names[item.id] ?? item.id}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div>
        <h4 className="font-mono text-xs text-ink-soft">Top suggestions</h4>
        {suggestions.recommendations.length > 0 ? (
          <ol className="mt-3 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {suggestions.recommendations.map((item, index) => (
              <RecommendationCard
                key={item.model.id}
                item={item}
                rank={index + 1}
              />
            ))}
          </ol>
        ) : (
          <p className="mt-2 max-w-3xl border-l-2 border-ink pl-4 text-[0.9375rem]">
            {suggestions.reasonForNone}
          </p>
        )}
      </div>

      <div>
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label htmlFor="comparison-provider" className="block text-sm">
              Provider
            </label>
            <select
              id="comparison-provider"
              value={provider}
              onChange={(event) => setProvider(event.target.value)}
              className="mt-1 rounded-sm border border-control bg-paper px-2.5 py-2 text-sm"
            >
              <option value="all">All providers</option>
              {providers.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="comparison-show" className="block text-sm">
              Show
            </label>
            <select
              id="comparison-show"
              value={show}
              onChange={(event) => setShow(event.target.value as Show)}
              className="mt-1 rounded-sm border border-control bg-paper px-2.5 py-2 text-sm"
            >
              <option value="fits">Within your quality setting</option>
              <option value="all">Every model</option>
            </select>
          </div>
        </div>
        <div
          role="region"
          aria-labelledby="comparison-caption"
          tabIndex={0}
          className="mt-4 overflow-x-auto border-y border-ink bg-paper"
        >
          <table className="w-full min-w-[44rem] text-left text-[0.9375rem]">
            <caption id="comparison-caption" className="sr-only">
              Monthly cost of {names[line.id] ?? "this workload"} on each model
            </caption>
            <thead>
              <tr className="border-b border-ink font-mono text-xs text-ink-soft">
                <th scope="col" className="py-2 pr-4 font-normal">
                  Model
                </th>
                <th scope="col" className="py-2 pr-4 text-right font-normal">
                  Monthly cost
                </th>
                <th scope="col" className="py-2 pr-4 text-right font-normal">
                  Per request
                </th>
                <th scope="col" className="py-2 pr-4 text-right font-normal">
                  Monthly savings
                </th>
                <th scope="col" className="py-2 pr-4 text-right font-normal">
                  Savings %
                </th>
                <th scope="col" className="py-2 font-normal">
                  Suitability
                </th>
              </tr>
            </thead>
            <tbody>
              <Row row={comparison.current} />
              {visible.map((row) => (
                <Row key={row.model.id} row={row} />
              ))}
            </tbody>
          </table>
        </div>
        {visible.length === 0 && (
          <p role="status" className="mt-3 text-[0.9375rem] text-ink-soft">
            No other model matches these filters.{" "}
            {show === "fits" && (
              <button
                type="button"
                onClick={() => setShow("all")}
                className="underline underline-offset-4 hover:text-ink"
              >
                Show every model
              </button>
            )}
          </p>
        )}
        {comparison.unpriced.length > 0 && (
          <p className="mt-3 text-sm text-ink-soft">
            Left out because their prices are missing:{" "}
            {comparison.unpriced.join(", ")}.
          </p>
        )}
      </div>
    </section>
  );
}
