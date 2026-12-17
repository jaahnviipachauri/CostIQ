/**
 * Quick, local checks on a plain-English workload description: does it name a provider, a monthly volume and a
 * token count? They only light up hints beside Line 00. The real reading happens on the server.
 */
export interface IntakeHints {
  provider: boolean;
  volume: boolean;
  tokens: boolean;
}

/** Providers and model families in the price list, plus Groq, which the rate sheet notes. */
const PROVIDER = /\b(openai|gpt|anthropic|claude|google|gemini|mistral|deepseek|together|groq|llama|qwen)\b/i;

/** A number, optionally with k / M / thousand / million, then a unit of traffic within two words. */
const VOLUME =
  /\b\d[\d,.]*\s*(?:k|m|thousand|million)?\s+(?:[a-z]+\s+){0,2}?(?:requests?|calls?|conversations?|questions?|queries|searches|messages?|emails?|pages?|records?|documents?|invoices?|chats?|tickets?|runs?|completions?|jobs?)\b/i;

/** A number, optionally with k, then "token" within two words: "1,500 input tokens", "2k-token prompts". */
const TOKENS = /\b\d[\d,.]*\s*k?[\s-]*(?:[a-z]+[\s-]+){0,2}?tokens?\b/i;

export function detectIntakeHints(text: string): IntakeHints {
  return { provider: PROVIDER.test(text), volume: VOLUME.test(text), tokens: TOKENS.test(text) };
}
