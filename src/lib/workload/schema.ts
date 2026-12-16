import { z } from "zod";
import { findModel } from "@/lib/catalog/models";
import { COUNT_LIMITS, MAX_LABEL_LENGTH, MAX_LINES, QUALITIES, TASK_TYPES } from "./limits";

const share = z.number().min(0).max(1);
const count = ({ min, max }: { min: number; max: number }) => z.number().int().min(min).max(max);

export const workloadLineSchema = z.strictObject({
  id: z.string().min(1).max(64),
  label: z.string().max(MAX_LABEL_LENGTH).optional(),
  modelId: z.string().refine((id) => findModel(id) !== undefined, "Choose a model from the list"),
  requestsPerMonth: count(COUNT_LIMITS.requestsPerMonth),
  inputTokens: count(COUNT_LIMITS.inputTokens),
  outputTokens: count(COUNT_LIMITS.outputTokens),
  task: z.enum(TASK_TYPES),
  quality: z.enum(QUALITIES),
  repeatedPrefixShare: share,
  batchableShare: share,
  usesCaching: z.boolean(),
  usesBatch: z.boolean(),
});

export const workloadSchema = z.array(workloadLineSchema).min(1).max(MAX_LINES);

export type WorkloadLine = z.infer<typeof workloadLineSchema>;
