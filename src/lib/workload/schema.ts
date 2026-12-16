import { z } from "zod";
import { findModel } from "@/lib/catalog/models";

export const TASK_TYPES = ["chat", "classification", "summarisation", "code", "rag", "agentic"] as const;
export const QUALITIES = ["frontier", "good-enough", "cheapest"] as const;
export const MAX_LINES = 10;

const share = z.number().min(0).max(1);

export const workloadLineSchema = z.strictObject({
  id: z.string().min(1).max(64),
  label: z.string().max(60).optional(),
  modelId: z.string().refine((id) => findModel(id) !== undefined, "Choose a model from the list"),
  requestsPerMonth: z.number().int().min(1).max(1_000_000_000),
  inputTokens: z.number().int().min(1).max(2_000_000),
  outputTokens: z.number().int().min(0).max(200_000),
  task: z.enum(TASK_TYPES),
  quality: z.enum(QUALITIES),
  repeatedPrefixShare: share,
  batchableShare: share,
  usesCaching: z.boolean(),
  usesBatch: z.boolean(),
});

export const workloadSchema = z.array(workloadLineSchema).min(1).max(MAX_LINES);

export type TaskType = (typeof TASK_TYPES)[number];
export type Quality = (typeof QUALITIES)[number];
export type WorkloadLine = z.infer<typeof workloadLineSchema>;
