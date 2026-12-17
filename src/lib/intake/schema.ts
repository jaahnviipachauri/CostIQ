import { z } from "zod";
import { MODELS } from "@/lib/catalog/models";
import { COUNT_LIMITS, MAX_LABEL_LENGTH, MAX_LINES, QUALITIES, TASK_TYPES } from "@/lib/workload/limits";

const MODEL_IDS = MODELS.map((model) => model.id) as [string, ...string[]];
const PROVIDERS = [...new Set(MODELS.map((model) => model.provider))] as [string, ...string[]];
const PROVIDER_OF = new Map(MODELS.map((model) => [model.id, model.provider]));

/** Fields the model may say it inferred rather than read. */
export const INFERABLE_FIELDS = [
  "provider",
  "modelId",
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "task",
  "quality",
  "repeatedPrefixPercent",
  "batchablePercent",
] as const;

const MAX_SUMMARY_LENGTH = 300;
const MAX_NOTES = 5;

/**
 * The shape sent to the model as its output format. Structured outputs do not enforce
 * number ranges, so every range is checked again by `intakeOutputSchema` below.
 */
export const aiOutputSchema = z.object({
  lines: z.array(
    z.object({
      name: z.string().nullable().describe(`A short name for this workload, at most ${MAX_LABEL_LENGTH} characters.`),
      summary: z.string().nullable().describe("One sentence describing the workload, from the person's own words."),
      provider: z.enum(PROVIDERS).nullable(),
      modelId: z.enum(MODEL_IDS).nullable(),
      requestsPerMonth: z.number().nullable(),
      inputTokens: z.number().nullable().describe("Average input tokens per request."),
      outputTokens: z.number().nullable().describe("Average output tokens per request."),
      task: z.enum(TASK_TYPES).nullable(),
      quality: z.enum(QUALITIES).nullable(),
      repeatedPrefixPercent: z.number().nullable().describe("Percent of each request's input that is identical every time, 0 to 100."),
      batchablePercent: z.number().nullable().describe("Percent of requests that could wait up to 24 hours, 0 to 100."),
      inferred: z.array(z.enum(INFERABLE_FIELDS)).describe("Fields whose value you worked out rather than read directly."),
    }),
  ),
  notes: z.array(z.string()).describe("Short notes about anything ambiguous or left empty. At most 5."),
});

const count = ({ min, max }: { min: number; max: number }) => z.number().int().min(min).max(max).nullable();
const percent = z.number().min(0).max(100).nullable();

const intakeLineSchema = z
  .strictObject({
    name: z.string().max(MAX_LABEL_LENGTH).nullable(),
    summary: z.string().max(MAX_SUMMARY_LENGTH).nullable(),
    provider: z.enum(PROVIDERS).nullable(),
    modelId: z.enum(MODEL_IDS).nullable(),
    requestsPerMonth: count(COUNT_LIMITS.requestsPerMonth),
    inputTokens: count(COUNT_LIMITS.inputTokens),
    outputTokens: count(COUNT_LIMITS.outputTokens),
    task: z.enum(TASK_TYPES).nullable(),
    quality: z.enum(QUALITIES).nullable(),
    repeatedPrefixPercent: percent,
    batchablePercent: percent,
    inferred: z.array(z.enum(INFERABLE_FIELDS)).max(INFERABLE_FIELDS.length),
  })
  .refine((line) => !line.modelId || !line.provider || PROVIDER_OF.get(line.modelId) === line.provider, {
    message: "The model must belong to the provider",
  });

/** The strict check every model reply must pass before anyone sees it. */
export const intakeOutputSchema = z.strictObject({
  lines: z.array(intakeLineSchema).max(MAX_LINES),
  notes: z.array(z.string().max(MAX_SUMMARY_LENGTH)).max(MAX_NOTES),
});

export type IntakeLine = z.infer<typeof intakeLineSchema>;
export type IntakeParse =
  | { ok: true; lines: IntakeLine[]; notes: string[] }
  | { ok: false; reason: "invalid" | "unclear" };

export function parseIntake(raw: unknown): IntakeParse {
  const result = intakeOutputSchema.safeParse(raw);
  if (!result.success) return { ok: false, reason: "invalid" };
  if (result.data.lines.length === 0) return { ok: false, reason: "unclear" };
  return { ok: true, ...result.data };
}
