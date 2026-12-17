import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { CATALOG_VERSION, MODELS } from "@/lib/catalog/models";
import type { Model } from "@/lib/catalog/types";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Models and prices",
  description: "Every model COSTIQ prices, with input, output, cache and batch prices and a link to each provider's pricing page.",
};

const money = (value: number) =>
  `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: value < 0.1 ? 4 : 3 })}`;

/** 1,047,576 becomes 1.05M and 128,000 becomes 128K. The exact figure is in PRICING_SOURCES.md. */
const tokens = (value: number) =>
  value >= 1_000_000 ? `${Number((value / 1_000_000).toFixed(2))}M` : `${Math.round(value / 1_000)}K`;

function notes(model: Model): string[] {
  const list: string[] = [];
  if (model.retiresOn) list.push(`Shuts down ${formatDate(model.retiresOn)}. Never recommended.`);
  if (model.longContext) {
    const band = model.longContext;
    list.push(`Above ${tokens(band.aboveInputTokens)} input tokens: ${money(band.inputPerM)} / ${money(band.outputPerM)}.`);
  }
  if (model.priceNote) list.push(model.priceNote);
  if (model.cache?.note) list.push(model.cache.note);
  return list;
}

const PROVIDERS = [...new Set(MODELS.map((model) => model.provider))];

export default function ModelsPage() {
  return (
    <Container className="py-12 sm:py-16">
      <h1 className="font-serif text-4xl leading-tight sm:text-5xl">Models and prices</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-text-soft">
        The {MODELS.length} models COSTIQ prices, from {PROVIDERS.length} providers. Prices are US dollars per million
        tokens on each provider&rsquo;s standard paid tier, read from the linked pages on{" "}
        {formatDate(CATALOG_VERSION)}.
      </p>
      <p className="mt-3 max-w-2xl leading-relaxed text-text-soft">
        A dash means the provider does not offer that discount. Batch prices apply to requests that can wait up to 24
        hours.
      </p>

      {PROVIDERS.map((provider) => {
        const models = MODELS.filter((model) => model.provider === provider);
        const source = models[0]!.source;
        return (
          <section key={provider} aria-labelledby={`provider-${provider}`} className="mt-12">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h2 id={`provider-${provider}`} className="text-2xl font-semibold tracking-tight">{provider}</h2>
              <a href={source.url} className="text-sm text-text-soft underline underline-offset-4 hover:text-text">
                Pricing page, checked {formatDate(source.checkedOn)}
              </a>
            </div>
            <div
              tabIndex={0}
              role="region"
              aria-label={`${provider} prices`}
              className="mt-4 overflow-x-auto border-y border-ink bg-paper"
            >
              <table className="w-full min-w-[52rem] border-collapse text-left text-[0.9375rem]">
                <thead className="border-b border-ink font-mono text-xs text-ink-soft">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">Model</th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">Input</th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">Output</th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">Cached input</th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">Batch</th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">Context</th>
                    <th scope="col" className="px-4 py-3 font-medium">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {models.map((model) => (
                    <tr key={model.id} className="border-t border-line align-top">
                      <th scope="row" className="min-w-44 px-4 py-3 font-normal">
                        {model.name}
                        <span className="block font-mono text-xs text-text-soft">{model.id}</span>
                      </th>
                      <td className="px-4 py-3 text-right font-mono">{money(model.inputPerM)}</td>
                      <td className="px-4 py-3 text-right font-mono">{money(model.outputPerM)}</td>
                      <td className="px-4 py-3 text-right font-mono">{model.cache ? money(model.cache.readPerM) : "–"}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-mono">
                        {model.batch ? `${Math.round(model.batch.discount * 100)}% off` : "–"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-mono">{tokens(model.contextTokens)}</td>
                      <td className="max-w-xs px-4 py-3 text-sm leading-relaxed text-text-soft">
                        {notes(model).map((note) => (
                          <span key={note} className="block">{note}</span>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
    </Container>
  );
}
