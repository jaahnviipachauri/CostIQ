import { CATALOG_VERSION, MODELS } from "@/lib/catalog/models";
import { formatDate, formatUsd } from "@/lib/format";
import { ladderFor, SAMPLE_TAGGING } from "@/lib/sample";
import { Section } from "./Section";

const TIER_NAMES = { 1: "Frontier", 2: "Capable", 3: "Basic" } as const;

const PROVIDERS = [...new Map(MODELS.map((model) => [model.provider, model.source.url]))];

export function ModelCoverage() {
  const rows = ladderFor("classification", SAMPLE_TAGGING);
  const largest = rows[0]?.monthlyCost ?? 1;

  return (
    <Section
      id="model-coverage"
      title={`The same job, priced on ${rows.length} models`}
      intro="This is one month of tagging 200,000 support tickets, at 600 tokens in and 20 out. The mint rows are the cheapest models in the top two quality tiers for this task."
      raised
    >
      <table className="w-full border-collapse text-left text-[0.9375rem]">
        <caption className="sr-only">Monthly list price of an example tagging job on each model, highest first</caption>
        <thead className="text-sm text-text-soft">
          <tr>
            <th scope="col" className="pb-3 font-normal">Model</th>
            <th scope="col" className="hidden pb-3 font-normal sm:table-cell">Quality tier</th>
            <th scope="col" className="pb-3 text-right font-normal sm:text-left">Monthly cost</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t border-line">
              <th scope="row" className="py-2.5 pr-4 align-middle font-medium sm:w-[17rem]">
                {row.name}
                <span className="block text-sm font-normal text-text-soft sm:hidden">{TIER_NAMES[row.tier]}</span>
              </th>
              <td className="hidden w-28 text-text-soft sm:table-cell">{TIER_NAMES[row.tier]}</td>
              <td className="py-2.5">
                <span className="flex items-center justify-end gap-3 sm:justify-start">
                  <span
                    className={`hidden h-2.5 min-w-0.5 rounded-r-sm sm:block ${row.isCheapestCapable ? "bg-accent" : "bg-control"}`}
                    style={{ width: `${(row.monthlyCost / largest) * 80}%` }}
                    aria-hidden="true"
                  />
                  <span className={`font-mono ${row.isCheapestCapable ? "text-accent" : ""}`}>
                    {formatUsd(row.monthlyCost)}
                  </span>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-10 grid gap-4 leading-relaxed text-text-soft md:grid-cols-2 md:gap-12">
        <p>
          List prices before caching or batch discounts, checked {formatDate(CATALOG_VERSION)}. Tiers come from public
          benchmark scores, and the cut-offs between them are our judgment. Test a cheaper model on your own data before
          you switch.
        </p>
        <p>
          Official pricing:{" "}
          {PROVIDERS.map(([provider, url], index) => (
            <span key={provider}>
              {index > 0 && ", "}
              <a href={url} className="text-text underline decoration-control underline-offset-4 hover:decoration-text">
                {provider}
              </a>
            </span>
          ))}
          . These companies have not endorsed this tool.
        </p>
      </div>
    </Section>
  );
}
