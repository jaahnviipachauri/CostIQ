import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { buildUserMessage, SYSTEM_PROMPT } from "@/lib/intake/prompt";
import { aiOutputSchema } from "@/lib/intake/schema";
import { INTAKE_TIMEOUT_MS, type IntakeDeps } from "@/lib/intake/service";
import { MAX_DESCRIPTION_LENGTH } from "@/lib/workload/limits";
import type { IntakeEnv } from "./intake-env";

const MAX_OUTPUT_TOKENS = 4_096;
/** Cache writes cost 1.25x input on Anthropic. We never ask for caching, but count it if it happens. */
const CACHE_WRITE_MULTIPLIER = 1.25;
/**
 * Generous upper bound on input tokens: the system prompt and output schema at one token per
 * character, plus the longest allowed description at one token per character.
 */
const WORST_CASE_INPUT_TOKENS =
  SYSTEM_PROMPT.length + JSON.stringify(zodOutputFormat(aiOutputSchema).schema).length + MAX_DESCRIPTION_LENGTH;

type ReadyEnv = Extract<IntakeEnv, { state: "ready" }>;

/** Price in millionths of a dollar: tokens x dollars per million tokens. */
export function worstCaseMicros(env: ReadyEnv): number {
  return Math.ceil(WORST_CASE_INPUT_TOKENS * env.inputPerM + MAX_OUTPUT_TOKENS * env.outputPerM);
}

export function anthropicComplete(env: ReadyEnv): IntakeDeps["complete"] {
  // One attempt only: retries would multiply cost and waiting time.
  const client = new Anthropic({ apiKey: env.apiKey, maxRetries: 0, timeout: INTAKE_TIMEOUT_MS });

  return async (description, signal) => {
    const response = await client.messages.create(
      {
        model: env.model,
        max_tokens: MAX_OUTPUT_TOKENS,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: buildUserMessage(description) }],
        output_config: { effort: "low", format: zodOutputFormat(aiOutputSchema) },
      },
      { signal },
    );

    const { usage } = response;
    const costMicros = Math.ceil(
      (usage.input_tokens + (usage.cache_read_input_tokens ?? 0)) * env.inputPerM +
        (usage.cache_creation_input_tokens ?? 0) * env.inputPerM * CACHE_WRITE_MULTIPLIER +
        usage.output_tokens * env.outputPerM,
    );

    // A refusal or a reply cut off at the token limit is not usable output.
    if (response.stop_reason !== "end_turn") return { raw: undefined, costMicros };

    const text = response.content.map((block) => (block.type === "text" ? block.text : "")).join("");
    try {
      return { raw: JSON.parse(text) as unknown, costMicros };
    } catch {
      return { raw: undefined, costMicros };
    }
  };
}
