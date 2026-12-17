import type { FieldMarks, FormLine } from "@/lib/workload/form";
import type { IntakeLine } from "./schema";

const formatCount = (value: number | null) => (value === null ? "" : value.toLocaleString("en-US"));

/**
 * Turns a checked intake line into an editable form line. Missing usage stays blank, so the
 * line cannot be priced until the person fills it in. Preferences the description did not
 * state get a cautious default and are marked as assumed.
 */
export function toFormLine(
  line: IntakeLine,
  id: string,
  models: readonly { id: string; cachesAutomatically: boolean }[],
): FormLine {
  const marks: FieldMarks = {};
  for (const field of line.inferred) {
    if (field !== "provider") marks[field] = "inferred";
  }
  const missing = (field: "modelId" | "requestsPerMonth" | "inputTokens" | "outputTokens") => {
    if (line[field] === null) marks[field] = "missing";
  };
  const assumed = (field: "task" | "quality" | "repeatedPrefixPercent" | "batchablePercent") => {
    if (line[field] === null) marks[field] = "assumed";
  };
  (["modelId", "requestsPerMonth", "inputTokens", "outputTokens"] as const).forEach(missing);
  (["task", "quality", "repeatedPrefixPercent", "batchablePercent"] as const).forEach(assumed);

  const model = models.find((option) => option.id === line.modelId);
  return {
    id,
    label: line.name ?? "",
    modelId: model?.id ?? "",
    requestsPerMonth: formatCount(line.requestsPerMonth),
    inputTokens: formatCount(line.inputTokens),
    outputTokens: formatCount(line.outputTokens),
    task: line.task ?? "chat",
    quality: line.quality ?? "good-enough",
    repeatedPrefixPercent: String(line.repeatedPrefixPercent ?? 0),
    batchablePercent: String(line.batchablePercent ?? 0),
    usesCaching: model?.cachesAutomatically ?? false,
    usesBatch: false,
    ...(Object.keys(marks).length > 0 ? { marks } : {}),
  };
}
