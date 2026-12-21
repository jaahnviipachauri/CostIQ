import { MODELS } from "../src/lib/catalog/models";
import { BENCHMARKS_CHECKED_ON, TASK_RULES, TIERS } from "../src/lib/catalog/tiers";
import type { Model, Source } from "../src/lib/catalog/types";
import { TASK_NAMES, TASK_TYPES, type TaskType } from "../src/lib/workload/limits";

/** At least two decimals, and up to six where the price needs them. */
function usd(amount: number): string {
  const trimmed = amount.toFixed(6).replace(/0+$/, "");
  const decimals = trimmed.split(".")[1]?.length ?? 0;
  return `$${amount.toFixed(Math.max(2, decimals))}`;
}

const cite = (source: Source): string => `${source.url} — checked ${source.checkedOn}`;

function pricingLines(model: Model): string[] {
  const { cache, batch, longContext } = model;
  const lines = [
    `- ${model.name}: input ${usd(model.inputPerM)} / output ${usd(model.outputPerM)} per 1M tokens — ${cite(model.source)}`,
    `  - Model ID: \`${model.id}\``,
  ];
  if (model.priceNote) lines.push(`  - ${model.priceNote}`);
  if (model.retiresOn) lines.push(`  - Shuts down ${model.retiresOn}. Priced for current users, never recommended.`);
  if (longContext) {
    lines.push(
      `- ${model.name} above ${longContext.aboveInputTokens.toLocaleString("en-US")} input tokens: input ${usd(longContext.inputPerM)} / output ${usd(longContext.outputPerM)} per 1M tokens — ${cite(model.source)}`,
    );
  }
  if (cache) {
    const storage = cache.storagePerMHour > 0 ? `, storage ${usd(cache.storagePerMHour)} per 1M tokens per hour` : "";
    lines.push(
      `- ${model.name} prompt caching: write ${usd(cache.writePerM)} / read ${usd(cache.readPerM)} per 1M tokens${storage} — ${cite(model.source)}`,
      `  - ${cache.mode === "automatic" ? "Automatic" : "Must be switched on"}; ${cache.ttlMinutes}-minute lifetime; ${cache.minPrefixTokens.toLocaleString("en-US")}-token minimum — ${cite(cache.source)}`,
    );
    if (cache.note) lines.push(`  - ${cache.note}`);
  }
  if (batch) {
    lines.push(
      `- ${model.name} batch: ${batch.discount * 100}% off; ${batch.stacksWithCache ? "combines with cache prices" : "not combined with cache prices"} — ${cite(batch.source)}`,
    );
  }
  return lines;
}

export function renderPricingSources(): string {
  const providers = [...new Set(MODELS.map((model) => model.provider))];
  const sections = providers.map((provider) =>
    [`## ${provider}`, "", ...MODELS.filter((model) => model.provider === provider).flatMap(pricingLines)].join("\n"),
  );
  return `# Pricing sources

Generated from \`src/lib/catalog/models.ts\` by \`npm run docs:pricing\`; do not edit by hand. CI fails if this file and the engine differ. Prices are USD list prices per 1 million tokens on each provider's standard paid tier: no free tier, priority tier or negotiated rate. The same prices are shown in the app at \`/models\`.

## How the prices were checked

- Every price was read from the provider page linked beside it on the date shown.
- On 16 December 2026 the author checked one model per provider by hand against those pages: OpenAI GPT-6.1 Terra, Anthropic Claude Sonnet 5.5, Google Gemini 4 Carbon, Mistral Large 4 and DeepSeek's Flash model. All matched. DeepSeek's page shows the off-peak price; COSTIQ uses the weekly blend described under DeepSeek.
- Together AI has not been checked by hand.
- On 20 December 2026 every base input and output price, for all 25 models, was compared again with the provider pages linked below, read by an automated fetch. All matched, including DeepSeek's weekly blend and Together AI's three models.

${sections.join("\n\n")}

## Gaps and exclusions

- DeepSeek sells two current text models, so it has no mid-tier entry.
- Together AI publishes no batch discount for its chat models, so none is claimed.
- Mistral lists no cached price for Mistral Small 4 or Ministral 3, so no caching saving is claimed.
- Gemini 3.8 Flash and 3.6 Flash are excluded: their prices double on 2027-01-01, which would overstate annual savings.
- Llama on Groq is excluded because Groq lists its price as "Contact Sales". Together AI covers hosted open-weight models instead.
- Regional, priority and fast-mode prices, free tiers, tool fees and taxes are excluded.
`;
}

function taskSection(task: TaskType): string {
  const rule = TASK_RULES[task];
  const bar = (value: number): string => (rule.metric === "intelligence" ? String(value) : `${Math.round(value * 100)}%`);
  const rows = MODELS.map((model) => ({ model, placement: TIERS[task][model.id]! }))
    .sort((a, b) => a.placement.tier - b.placement.tier)
    .map(
      ({ model, placement }) =>
        `| ${model.name} | ${placement.tier} | ${placement.recommendable ? "Yes" : "No"} | [${placement.evidence}](${placement.sourceUrl})${placement.judgment ? ` ${placement.judgment}` : ""} |`,
    );
  return `## ${TASK_NAMES[task]}

Source: [${rule.benchmark}](${rule.url}). ${rule.why} Tier 1 starts at ${bar(rule.frontier)}, tier 2 at ${bar(rule.capable)}. Below ${bar(rule.floor)}, a model is never recommended.

| Model | Tier | Can be recommended | Evidence |
|---|---|---|---|
${rows.join("\n")}`;
}

export function renderModelTiers(): string {
  return `# Model tiers

Generated from \`src/lib/catalog/tiers.ts\` by \`npm run docs:pricing\`; do not edit by hand. Results were read on ${BENCHMARKS_CHECKED_ON}.

Tier 1 is frontier, tier 2 is capable and tier 3 is basic. "Must stay frontier" allows tier 1, "good enough is fine" allows tiers 1 and 2, and "cheapest that works" allows any tier above the floor.

## Where judgment was used

- **The cut-offs are ours.** They were chosen after looking at the scores, to separate visible groups. The benchmarks do not define tiers, and models close to a line could reasonably move.
- **The tests are stand-ins.** They are harder than most production work, especially for classification and summarisation. Run your own sample before switching.
- **One source.** Artificial Analysis tests the models under one method, which makes scores comparable but means its choices affect every placement.
- **Reasoning settings.** Scores use medium reasoning where published. Higher settings score better but produce more billable tokens. Models published only at maximum are capped at tier 2.
- **Same token counts.** The engine assumes a new model uses as many tokens as the old one. Tokenisers and reasoning length differ, so real costs will vary.
- **Hosting.** Scores for open-weight models may come from a different host or precision than Together AI's.

${TASK_TYPES.map(taskSection).join("\n\n")}
`;
}
