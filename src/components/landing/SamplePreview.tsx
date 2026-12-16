import { CornerDownRight } from "lucide-react";
import { CATALOG_VERSION } from "@/lib/catalog/models";
import { formatDate, formatUsd } from "@/lib/format";
import { SAMPLE_LINES } from "@/lib/sample";

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export function SamplePreview() {
  const current = sum(SAMPLE_LINES.map((line) => line.currentCost));
  const suggested = sum(SAMPLE_LINES.map((line) => line.suggestedCost));
  const saving = current - suggested;
  const largest = Math.max(...SAMPLE_LINES.map((line) => line.currentCost));

  return (
    <figure className="rounded-lg border border-line bg-surface shadow-[0_32px_80px_-24px_black]">
      <figcaption className="flex items-center justify-between gap-4 border-b border-line px-5 py-3.5 text-sm sm:px-6">
        <span className="font-medium">Sample data, not a customer</span>
        <span className="text-text-soft">per month</span>
      </figcaption>

      <dl className="grid grid-cols-2 gap-y-5 px-5 py-6 sm:px-6">
        <div className="col-span-2">
          <dt className="text-sm text-text-soft">Possible saving</dt>
          <dd className="mt-1 flex items-baseline gap-3">
            <span className="text-5xl font-semibold tracking-tight text-accent">{formatUsd(saving)}</span>
            <span className="text-text-soft">{Math.round((saving / current) * 100)}% less</span>
          </dd>
        </div>
        <div>
          <dt className="text-sm text-text-soft">Spend today</dt>
          <dd className="mt-1 font-mono text-lg">{formatUsd(current)}</dd>
        </div>
        <div>
          <dt className="text-sm text-text-soft">After switching models</dt>
          <dd className="mt-1 font-mono text-lg">{formatUsd(suggested)}</dd>
        </div>
      </dl>

      <ul className="border-t border-line">
        {SAMPLE_LINES.map((line) => (
          <li key={line.name} className="border-b border-line px-5 py-4 last:border-b-0 sm:px-6">
            <p className="flex flex-wrap justify-between gap-x-4 text-sm">
              <span className="font-medium">{line.name}</span>
              <span className="text-text-soft">{line.volume}</span>
            </p>
            <Bar name={line.from.name} cost={line.currentCost} share={line.currentCost / largest} />
            <Bar name={line.to.name} cost={line.suggestedCost} share={line.suggestedCost / largest} suggested />
          </li>
        ))}
      </ul>

      <p className="border-t border-line px-5 py-3.5 text-sm text-text-soft sm:px-6">
        Invented volumes at real list prices, checked {formatDate(CATALOG_VERSION)}. Model changes only.
      </p>
    </figure>
  );
}

interface BarProps {
  name: string;
  cost: number;
  share: number;
  suggested?: boolean;
}

function Bar({ name, cost, share, suggested = false }: BarProps) {
  return (
    <div className="mt-3">
      <p className="flex justify-between gap-4 text-sm">
        <span className="flex items-center gap-1.5">
          {suggested && <CornerDownRight className="size-3.5 text-accent" aria-hidden="true" />}
          <span className="sr-only">{suggested ? "Suggested:" : "Current:"} </span>
          {name}
        </span>
        <span className="font-mono">{formatUsd(cost)}</span>
      </p>
      <div
        className={`mt-1.5 h-1.5 min-w-0.5 rounded-r-sm ${suggested ? "bg-accent" : "bg-control"}`}
        style={{ width: `${share * 100}%` }}
      />
    </div>
  );
}
