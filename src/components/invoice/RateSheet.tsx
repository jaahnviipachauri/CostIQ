import { RulerTable } from "./RulerTable";
import { MODELS } from "@/lib/catalog/models";
import type { Model } from "@/lib/catalog/types";
import { formatDate } from "@/lib/format";
import { usd } from "./money";

function cachingLabel(models: Model[]): string {
  const modes = new Set(
    models.flatMap((model) => (model.cache ? [model.cache.mode] : [])),
  );
  if (modes.size === 0) return "Not offered";
  if (modes.size === 2) return "Automatic and explicit";
  return modes.has("automatic") ? "Automatic" : "Explicit, needs a code change";
}

function batchLabel(models: Model[]): string {
  const discounts = new Set(
    models.flatMap((model) =>
      model.batch ? [Math.round(model.batch.discount * 100)] : [],
    ),
  );
  if (discounts.size === 0) return "Not offered";
  return `${[...discounts].join("–")}% off`;
}

/** The providers COSTIQ prices, as a ruled index. Built from the same catalogue as the engine. */
export function RateSheet() {
  const providers = [...new Set(MODELS.map((model) => model.provider))].map(
    (provider) => {
      const models = MODELS.filter((model) => model.provider === provider);
      const cheapest = models.reduce((low, model) =>
        model.inputPerM < low.inputPerM ? model : low,
      );
      return { provider, models, cheapest };
    },
  );
  const checkedOn = MODELS[0].source.checkedOn;

  return (
    <div>
      <p className="mb-4 inline-block border border-ink px-2 py-1 font-mono text-[0.6875rem] font-medium">
        Pricing snapshot · {formatDate(checkedOn)}
      </p>
      <div
        className="overflow-x-auto"
        tabIndex={0}
        role="region"
        aria-label="Provider rate sheet"
      >
        <RulerTable>
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">
              Providers, their models and discounts
            </caption>
            <thead>
              <tr className="border-b border-ink font-mono text-[0.6875rem] text-ink-soft">
                <th scope="col" className="py-2 pr-4 font-normal">
                  Provider
                </th>
                <th scope="col" className="py-2 pr-4 text-right font-normal">
                  Models
                </th>
                <th scope="col" className="py-2 pr-4 font-normal">
                  Cheapest input
                </th>
                <th scope="col" className="py-2 pr-4 font-normal">
                  Prompt caching
                </th>
                <th scope="col" className="py-2 pr-4 font-normal">
                  Batch API
                </th>
                <th scope="col" className="py-2 font-normal">
                  Source
                </th>
              </tr>
            </thead>
            <tbody>
              {providers.map(({ provider, models, cheapest }) => (
                <tr key={provider} className="border-b border-rule">
                  <th scope="row" className="py-3 pr-4 font-medium">
                    {provider}
                  </th>
                  <td className="py-3 pr-4 text-right font-mono">
                    {models.length}
                  </td>
                  <td className="py-3 pr-4 font-mono">
                    {usd(cheapest.inputPerM)} /M{" "}
                    <span className="font-sans text-ink-soft">
                      ({cheapest.name})
                    </span>
                  </td>
                  <td className="py-3 pr-4">{cachingLabel(models)}</td>
                  <td className="py-3 pr-4 font-mono">{batchLabel(models)}</td>
                  <td className="py-3">
                    <a
                      href={models[0].source.url}
                      className="underline decoration-hairline underline-offset-4 hover:decoration-ink"
                    >
                      Pricing page
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </RulerTable>
      </div>
      <p className="mt-3 text-[0.8125rem] text-ink-soft">
        Together AI and Groq stand in for hosted open-weight models. Groq lists
        prices for its GPT-OSS models only (its Llama models are &ldquo;Contact
        sales&rdquo; and are left out), and no benchmark score is published for
        them yet, so COSTIQ prices them but never recommends them. Every model and
        price is on the{" "}
        <a href="/models" className="underline underline-offset-4">
          prices page
        </a>
        .
      </p>
    </div>
  );
}
