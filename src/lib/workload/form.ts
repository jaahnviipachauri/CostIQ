import {
  COUNT_LIMITS,
  MAX_LABEL_LENGTH,
  MAX_LINES,
  QUALITIES,
  TASK_TYPES,
  type Quality,
  type TaskType,
} from "./limits";
import type { WorkloadLine } from "./schema";

/** Fields the plain-English entry can fill, and how sure it was about each. */
export type MarkableField =
  | "modelId"
  | "requestsPerMonth"
  | "inputTokens"
  | "outputTokens"
  | "task"
  | "quality"
  | "repeatedPrefixPercent"
  | "batchablePercent";

/** inferred: worked out from the description. assumed: not mentioned, so a default. missing: must be filled in. */
export type FieldMark = "inferred" | "assumed" | "missing";
export type FieldMarks = Partial<Record<MarkableField, FieldMark>>;

/** A line as typed. Numbers stay as text so unfinished input survives a reload. */
export interface FormLine {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: string;
  inputTokens: string;
  outputTokens: string;
  task: TaskType;
  quality: Quality;
  repeatedPrefixPercent: string;
  batchablePercent: string;
  usesCaching: boolean;
  usesBatch: boolean;
  /** Present only on lines filled from a description. Editing a field removes its mark. */
  marks?: FieldMarks;
}

export type FieldErrors = Partial<Record<keyof FormLine, string>>;
export type LineValidation = { ok: true; line: WorkloadLine } | { ok: false; errors: FieldErrors };

export function emptyLine(id: string, modelId: string): FormLine {
  return {
    id,
    label: "",
    modelId,
    requestsPerMonth: "",
    inputTokens: "",
    outputTokens: "",
    task: "chat",
    quality: "good-enough",
    repeatedPrefixPercent: "0",
    batchablePercent: "0",
    usesCaching: false,
    usesBatch: false,
  };
}

const COUNT_PATTERN = /^(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?([km])?$/i;

/** Reads whole numbers such as 50000, 50,000, 50k and 1.5m. */
export function parseCount(text: string): number | null {
  const match = COUNT_PATTERN.exec(text.trim());
  if (!match) return null;
  const suffix = match[3]?.toLowerCase();
  const multiplier = suffix === "m" ? 1_000_000 : suffix === "k" ? 1_000 : 1;
  const value = Number(`${match[1]!.replaceAll(",", "")}${match[2] ?? ""}`) * multiplier;
  const rounded = Math.round(value);
  return Math.abs(value - rounded) < 1e-6 ? rounded : null;
}

function parsePercent(text: string): number | null {
  const trimmed = text.trim().replace(/%$/, "");
  if (!/^\d+(\.\d+)?$/.test(trimmed)) return null;
  const value = Number(trimmed);
  return value <= 100 ? value : null;
}

export function validateLine(form: FormLine): LineValidation {
  const errors: FieldErrors = {};

  const count = (field: keyof typeof COUNT_LIMITS): number => {
    const { min, max } = COUNT_LIMITS[field];
    const value = parseCount(form[field]);
    if (value !== null && value >= min && value <= max) return value;
    errors[field] =
      value === null
        ? "Enter a whole number, such as 50,000 or 50k."
        : `Enter a number from ${min.toLocaleString("en-US")} to ${max.toLocaleString("en-US")}.`;
    return 0;
  };

  const percent = (field: "repeatedPrefixPercent" | "batchablePercent"): number => {
    const value = parsePercent(form[field]);
    if (value === null) errors[field] = "Enter a percentage from 0 to 100.";
    return (value ?? 0) / 100;
  };

  if (!form.modelId) errors.modelId = "Choose the model you use.";

  const label = form.label.trim();
  if (label.length > MAX_LABEL_LENGTH) errors.label = `Use ${MAX_LABEL_LENGTH} characters or fewer.`;

  const line: WorkloadLine = {
    id: form.id,
    ...(label ? { label } : {}),
    modelId: form.modelId,
    requestsPerMonth: count("requestsPerMonth"),
    inputTokens: count("inputTokens"),
    outputTokens: count("outputTokens"),
    task: form.task,
    quality: form.quality,
    repeatedPrefixShare: percent("repeatedPrefixPercent"),
    batchableShare: percent("batchablePercent"),
    usesCaching: form.usesCaching,
    usesBatch: form.usesBatch,
  };

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, line };
}

const TEXT_FIELDS = [
  "id",
  "label",
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "repeatedPrefixPercent",
  "batchablePercent",
] as const;

function isFormLine(value: unknown, knownModels: ReadonlySet<string>): value is FormLine {
  if (typeof value !== "object" || value === null) return false;
  const line = value as Record<string, unknown>;
  return (
    TEXT_FIELDS.every((field) => typeof line[field] === "string") &&
    typeof line.modelId === "string" &&
    (line.modelId === "" || knownModels.has(line.modelId)) &&
    (line.marks === undefined || (typeof line.marks === "object" && line.marks !== null)) &&
    TASK_TYPES.some((task) => task === line.task) &&
    QUALITIES.some((quality) => quality === line.quality) &&
    typeof line.usesCaching === "boolean" &&
    typeof line.usesBatch === "boolean"
  );
}

/** Returns null when the saved draft cannot be used, so the caller can start afresh. */
export function parseDraft(raw: string | null, knownModels: ReadonlySet<string>): FormLine[] | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    const usable =
      Array.isArray(value) &&
      value.length > 0 &&
      value.length <= MAX_LINES &&
      value.every((line) => isFormLine(line, knownModels));
    return usable ? value : null;
  } catch {
    return null;
  }
}
