import { formatUsd } from "@/lib/format";

export interface SpendLine {
  id: string;
  name: string;
  modelName: string;
  monthlyCost: number;
}

export function SpendSummary({ lines }: { lines: SpendLine[] | null }) {
  const total = lines?.reduce((sum, line) => sum + line.monthlyCost, 0) ?? 0;
  return (
    <section aria-labelledby="spend-title" className="rounded-lg border border-line bg-surface p-5 sm:p-6">
      <h2 id="spend-title" className="font-medium">Your current spend</h2>
      <div aria-live="polite">
        {lines ? (
          <>
            <p className="mt-4 text-4xl font-semibold tracking-tight">{formatUsd(total)}</p>
            <p className="mt-1 text-text-soft">a month, or {formatUsd(total * 12)} a year</p>
            <ul className="mt-5 border-t border-line">
              {lines.map((line) => (
                <li key={line.id} className="flex justify-between gap-4 border-b border-line py-3 text-[0.9375rem]">
                  <span className="min-w-0 break-words">
                    {line.name}
                    <span className="block text-sm text-text-soft">{line.modelName}</span>
                  </span>
                  <span className="font-mono">{formatUsd(line.monthlyCost)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-text-soft">
              At list price, before any caching or batch discount you already get. Cheaper options and savings are not
              ready yet.
            </p>
          </>
        ) : (
          <p className="mt-3 leading-relaxed text-text-soft">
            Fill in your workload and choose Calculate. Your monthly cost at list price appears here.
          </p>
        )}
      </div>
    </section>
  );
}
