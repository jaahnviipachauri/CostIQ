import type { BatchRule, CacheRule, Model, Source } from "./types";

export const CATALOG_VERSION = "2026-12-16";

const checked = (url: string): Source => ({ url, checkedOn: "2026-12-16" });

const halfPriceBatch = (source: Source, stacksWithCache: boolean): BatchRule => ({
  discount: 0.5,
  stacksWithCache,
  source,
});

const OPENAI_PRICING = checked("https://developers.openai.com/api/docs/pricing");
const OPENAI_CACHING = checked("https://developers.openai.com/api/docs/guides/prompt-caching");
const ANTHROPIC_PRICING = checked("https://platform.claude.com/docs/en/about-claude/pricing");
const ANTHROPIC_CACHING = checked("https://platform.claude.com/docs/en/build-with-claude/prompt-caching");
const GOOGLE_PRICING = checked("https://ai.google.dev/gemini-api/docs/pricing");
const GOOGLE_CACHING = checked("https://ai.google.dev/gemini-api/docs/caching");
const MISTRAL_PRICING = checked("https://docs.mistral.ai/inference/pricing");
const MISTRAL_CACHING = checked("https://docs.mistral.ai/inference/conversations/advanced/prompt-caching");
const MISTRAL_BATCH = checked("https://docs.mistral.ai/inference/batch-processing");
const DEEPSEEK_PRICING = checked("https://api-docs.deepseek.com/quick_start/pricing");
const DEEPSEEK_CACHING = checked("https://api-docs.deepseek.com/guides/kv_cache");
const TOGETHER_PRICING = checked("https://docs.together.ai/docs/serverless/models");
const TOGETHER_CACHING = checked("https://docs.together.ai/docs/inference/chat/prompt-caching");
/** Read 18 December 2026. groq.com/pricing now redirects to the home page; prices are in the developer docs. */
const groqChecked = (url: string): Source => ({ url, checkedOn: "2026-12-18" });
const GROQ_PRICING = groqChecked("https://console.groq.com/docs/models");
const GROQ_CACHING = groqChecked("https://console.groq.com/docs/prompt-caching");
const GROQ_BATCH = groqChecked("https://console.groq.com/docs/batch");

const openAiCache = (readPerM: number, writePerM: number): CacheRule => ({
  mode: "automatic",
  readPerM,
  writePerM,
  storagePerMHour: 0,
  ttlMinutes: 30,
  minPrefixTokens: 1_024,
  source: OPENAI_CACHING,
});

const openAiLegacyCache = (readPerM: number, writePerM: number): CacheRule => ({
  mode: "automatic",
  readPerM,
  writePerM,
  storagePerMHour: 0,
  ttlMinutes: 5,
  minPrefixTokens: 1_024,
  note: "Assumption: OpenAI says the minimum varies and entries last 5 to 10 minutes; we use 1,024 tokens and 5 minutes.",
  source: OPENAI_CACHING,
});

const anthropicCache = (readPerM: number, writePerM: number): CacheRule => ({
  mode: "explicit",
  readPerM,
  writePerM,
  storagePerMHour: 0,
  ttlMinutes: 5,
  minPrefixTokens: 512,
  source: ANTHROPIC_CACHING,
});

const gemini4Cache = (readPerM: number, inputPerM: number): CacheRule => ({
  mode: "automatic",
  readPerM,
  writePerM: inputPerM,
  storagePerMHour: 0,
  ttlMinutes: 5,
  minPrefixTokens: 4_096,
  note: "Assumption: Google guarantees no lifetime today, so we use the 5-minute minimum it introduces on 2027-01-12. Cache writes will cost 1.25x input from that date.",
  source: GOOGLE_CACHING,
});

const togetherCache = (readPerM: number, inputPerM: number): CacheRule => ({
  mode: "automatic",
  readPerM,
  writePerM: inputPerM,
  storagePerMHour: 0,
  ttlMinutes: 60,
  minPrefixTokens: 1_024,
  note: "Assumption: Together says entries typically last about an hour and the minimum varies by model; we use 1,024 tokens.",
  source: TOGETHER_CACHING,
});

const groqCache = (inputPerM: number): CacheRule => ({
  mode: "automatic",
  readPerM: inputPerM * 0.5,
  writePerM: inputPerM,
  storagePerMHour: 0,
  ttlMinutes: 120,
  minPrefixTokens: 1_024,
  note: "Assumption: Groq gives a minimum of 128 to 1,024 tokens depending on the model without saying which; we use 1,024. Entries expire after 2 hours unused.",
  source: GROQ_CACHING,
});

/** Peak hours are 01:00-04:00 and 06:00-10:00 UTC, Monday to Friday: 35 of 168 hours, at double price. */
const DEEPSEEK_PEAK_SHARE = 35 / 168;
const deepSeekBlend = (offPeak: number): number => offPeak * (1 + DEEPSEEK_PEAK_SHARE);

const deepSeekCache = (offPeakRead: number, offPeakInput: number): CacheRule => ({
  mode: "automatic",
  readPerM: deepSeekBlend(offPeakRead),
  writePerM: deepSeekBlend(offPeakInput),
  storagePerMHour: 0,
  ttlMinutes: 120,
  minPrefixTokens: 1_024,
  note: "Assumption: DeepSeek says entries usually last a few hours to a few days and gives no minimum on this page; we use 2 hours and 1,024 tokens.",
  source: DEEPSEEK_CACHING,
});

export const MODELS: readonly Model[] = [
  {
    id: "gpt-6.3-astra",
    provider: "OpenAI",
    name: "GPT-6.3 Astra",
    size: "flagship",
    inputPerM: 8,
    outputPerM: 40,
    contextTokens: 1_050_000,
    longContext: { aboveInputTokens: 272_000, inputPerM: 16, outputPerM: 60 },
    cache: openAiCache(0.4, 10),
    batch: halfPriceBatch(OPENAI_PRICING, true),
    source: OPENAI_PRICING,
  },
  {
    id: "gpt-6.2-sol",
    provider: "OpenAI",
    name: "GPT-6.2 Sol",
    size: "mid",
    inputPerM: 2,
    outputPerM: 10,
    contextTokens: 1_050_000,
    longContext: { aboveInputTokens: 272_000, inputPerM: 4, outputPerM: 15 },
    cache: openAiCache(0.1, 2.5),
    batch: halfPriceBatch(OPENAI_PRICING, true),
    source: OPENAI_PRICING,
  },
  {
    id: "gpt-6.1-terra",
    provider: "OpenAI",
    name: "GPT-6.1 Terra",
    size: "mid",
    inputPerM: 1,
    outputPerM: 5,
    contextTokens: 1_050_000,
    longContext: { aboveInputTokens: 272_000, inputPerM: 2, outputPerM: 7.5 },
    cache: openAiCache(0.05, 1.25),
    batch: halfPriceBatch(OPENAI_PRICING, true),
    source: OPENAI_PRICING,
  },
  {
    id: "gpt-6-luna",
    provider: "OpenAI",
    name: "GPT-6 Luna",
    size: "small",
    inputPerM: 0.1,
    outputPerM: 0.5,
    contextTokens: 1_050_000,
    longContext: { aboveInputTokens: 272_000, inputPerM: 0.2, outputPerM: 0.75 },
    cache: openAiCache(0.01, 0.125),
    batch: halfPriceBatch(OPENAI_PRICING, true),
    source: OPENAI_PRICING,
  },
  {
    id: "gpt-4o",
    provider: "OpenAI",
    name: "GPT-4o",
    size: "flagship",
    inputPerM: 2.5,
    outputPerM: 10,
    contextTokens: 128_000,
    cache: openAiLegacyCache(1.25, 2.5),
    batch: halfPriceBatch(OPENAI_PRICING, false),
    retiresOn: "2027-01-14",
    source: OPENAI_PRICING,
  },
  {
    id: "gpt-4.1",
    provider: "OpenAI",
    name: "GPT-4.1",
    size: "flagship",
    inputPerM: 2,
    outputPerM: 8,
    contextTokens: 1_047_576,
    cache: openAiLegacyCache(0.5, 2),
    batch: halfPriceBatch(OPENAI_PRICING, false),
    retiresOn: "2027-01-14",
    source: OPENAI_PRICING,
  },
  {
    id: "gpt-4o-mini",
    provider: "OpenAI",
    name: "GPT-4o mini",
    size: "small",
    inputPerM: 0.15,
    outputPerM: 0.6,
    contextTokens: 128_000,
    cache: openAiLegacyCache(0.075, 0.15),
    batch: halfPriceBatch(OPENAI_PRICING, false),
    retiresOn: "2027-01-14",
    source: OPENAI_PRICING,
  },
  {
    id: "claude-fable-5-2",
    provider: "Anthropic",
    name: "Claude Fable 5.2",
    size: "flagship",
    inputPerM: 8,
    outputPerM: 40,
    contextTokens: 1_000_000,
    cache: anthropicCache(0.2, 10),
    batch: halfPriceBatch(ANTHROPIC_PRICING, true),
    source: ANTHROPIC_PRICING,
  },
  {
    id: "claude-opus-5-5",
    provider: "Anthropic",
    name: "Claude Opus 5.5",
    size: "flagship",
    inputPerM: 4,
    outputPerM: 20,
    contextTokens: 1_000_000,
    cache: anthropicCache(0.2, 5),
    batch: halfPriceBatch(ANTHROPIC_PRICING, true),
    source: ANTHROPIC_PRICING,
  },
  {
    id: "claude-sonnet-5-5",
    provider: "Anthropic",
    name: "Claude Sonnet 5.5",
    size: "mid",
    inputPerM: 2,
    outputPerM: 10,
    contextTokens: 1_000_000,
    cache: anthropicCache(0.1, 2.5),
    batch: halfPriceBatch(ANTHROPIC_PRICING, true),
    source: ANTHROPIC_PRICING,
  },
  {
    id: "claude-haiku-5-5",
    provider: "Anthropic",
    name: "Claude Haiku 5.5",
    size: "small",
    inputPerM: 0.1,
    outputPerM: 0.5,
    contextTokens: 1_000_000,
    longContext: { aboveInputTokens: 100_000, inputPerM: 0.5, outputPerM: 2.5 },
    cache: anthropicCache(0.01, 0.125),
    batch: halfPriceBatch(ANTHROPIC_PRICING, true),
    source: ANTHROPIC_PRICING,
  },
  {
    id: "gemini-4-carbon",
    provider: "Google",
    name: "Gemini 4 Carbon",
    size: "flagship",
    inputPerM: 4,
    outputPerM: 20,
    contextTokens: 1_048_576,
    cache: gemini4Cache(0.2, 4),
    batch: halfPriceBatch(GOOGLE_PRICING, true),
    source: GOOGLE_PRICING,
  },
  {
    id: "gemini-4-neon",
    provider: "Google",
    name: "Gemini 4 Neon",
    size: "mid",
    inputPerM: 3,
    outputPerM: 15,
    contextTokens: 1_048_576,
    cache: gemini4Cache(0.15, 3),
    batch: halfPriceBatch(GOOGLE_PRICING, true),
    source: GOOGLE_PRICING,
  },
  {
    id: "gemini-4-hydrogen",
    provider: "Google",
    name: "Gemini 4 Hydrogen",
    size: "mid",
    inputPerM: 1.5,
    outputPerM: 7.5,
    contextTokens: 1_048_576,
    cache: gemini4Cache(0.075, 1.5),
    batch: halfPriceBatch(GOOGLE_PRICING, true),
    source: GOOGLE_PRICING,
  },
  {
    id: "gemini-3.5-flash-lite",
    provider: "Google",
    name: "Gemini 3.5 Flash-Lite",
    size: "small",
    inputPerM: 0.3,
    outputPerM: 2.5,
    contextTokens: 1_048_576,
    cache: {
      mode: "explicit",
      readPerM: 0.03,
      writePerM: 0.3,
      storagePerMHour: 1,
      ttlMinutes: 60,
      minPrefixTokens: 4_096,
      note: "Assumption: Google lists no minimum for this model, so we use the 4,096 tokens it lists for its other current models.",
      source: GOOGLE_PRICING,
    },
    batch: halfPriceBatch(GOOGLE_PRICING, false),
    source: GOOGLE_PRICING,
  },
  {
    id: "mistral-large-4",
    provider: "Mistral",
    name: "Mistral Large 4",
    size: "flagship",
    inputPerM: 0.7,
    outputPerM: 2.1,
    contextTokens: 1_000_000,
    cache: {
      mode: "explicit",
      readPerM: 0.07,
      writePerM: 0.7,
      storagePerMHour: 0,
      ttlMinutes: 5,
      minPrefixTokens: 64,
      note: "Assumption: Mistral publishes no cache lifetime, so we use 5 minutes.",
      source: MISTRAL_CACHING,
    },
    batch: halfPriceBatch(MISTRAL_BATCH, false),
    source: MISTRAL_PRICING,
  },
  {
    id: "mistral-small-4",
    provider: "Mistral",
    name: "Mistral Small 4",
    size: "mid",
    inputPerM: 0.15,
    outputPerM: 0.6,
    contextTokens: 256_000,
    batch: halfPriceBatch(MISTRAL_BATCH, false),
    source: MISTRAL_PRICING,
  },
  {
    id: "ministral-3-3b",
    provider: "Mistral",
    name: "Ministral 3 (3B)",
    size: "small",
    inputPerM: 0.1,
    outputPerM: 0.1,
    contextTokens: 256_000,
    batch: halfPriceBatch(MISTRAL_BATCH, false),
    source: MISTRAL_PRICING,
  },
  {
    id: "deepseek-v4-pro",
    provider: "DeepSeek",
    name: "DeepSeek V4 Pro",
    size: "flagship",
    inputPerM: deepSeekBlend(0.66),
    outputPerM: deepSeekBlend(1.98),
    contextTokens: 1_000_000,
    cache: deepSeekCache(0.022, 0.66),
    priceNote: "Blend for traffic spread evenly over the week: off-peak $0.66 / $1.98, peak $1.32 / $3.96.",
    source: DEEPSEEK_PRICING,
  },
  {
    id: "deepseek-flash",
    provider: "DeepSeek",
    name: "DeepSeek V4.1 Flash",
    size: "small",
    inputPerM: deepSeekBlend(0.15),
    outputPerM: deepSeekBlend(0.6),
    contextTokens: 1_000_000,
    cache: deepSeekCache(0.003, 0.15),
    priceNote: "Blend for traffic spread evenly over the week: off-peak $0.15 / $0.60, peak $0.30 / $1.20.",
    source: DEEPSEEK_PRICING,
  },
  {
    id: "together-kimi-k3.1-pro",
    provider: "Together AI",
    name: "Kimi K3.1 Pro (open weights)",
    size: "flagship",
    inputPerM: 2,
    outputPerM: 10,
    contextTokens: 1_048_576,
    cache: togetherCache(0.2, 2),
    source: TOGETHER_PRICING,
  },
  {
    id: "together-step-5",
    provider: "Together AI",
    name: "Step 5 (open weights)",
    size: "mid",
    inputPerM: 1,
    outputPerM: 2.7,
    contextTokens: 1_048_576,
    cache: togetherCache(0.1, 1),
    source: TOGETHER_PRICING,
  },
  {
    id: "together-glm-5.3-flash",
    provider: "Together AI",
    name: "GLM-5.3 Flash (open weights)",
    size: "small",
    inputPerM: 0.15,
    outputPerM: 0.5,
    contextTokens: 1_048_575,
    cache: togetherCache(0.03, 0.15),
    source: TOGETHER_PRICING,
  },
  {
    id: "groq-gpt-oss-120b",
    provider: "Groq",
    name: "GPT-OSS 120B (open weights)",
    size: "mid",
    inputPerM: 0.33,
    outputPerM: 0.71,
    contextTokens: 131_072,
    cache: groqCache(0.33),
    batch: halfPriceBatch(GROQ_BATCH, false),
    source: GROQ_PRICING,
  },
  {
    id: "groq-gpt-oss-20b",
    provider: "Groq",
    name: "GPT-OSS 20B (open weights)",
    size: "small",
    inputPerM: 0.17,
    outputPerM: 0.36,
    contextTokens: 131_072,
    cache: groqCache(0.17),
    batch: halfPriceBatch(GROQ_BATCH, false),
    source: GROQ_PRICING,
  },
];

const MODELS_BY_ID = new Map(MODELS.map((model) => [model.id, model]));

export function findModel(id: string): Model | undefined {
  return MODELS_BY_ID.get(id);
}
