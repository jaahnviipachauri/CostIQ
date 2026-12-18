import { z } from "zod";
import { MAX_LABEL_LENGTH, MAX_LINES } from "@/lib/workload/limits";
import { workloadSchema } from "@/lib/workload/schema";

/** What the browser sends to make a report: the checked form lines and the scenario on screen. No description, no contact details. */
export const reportRequestSchema = z.strictObject({
  lines: workloadSchema,
  scenario: z.enum(["conservative", "balanced", "aggressive", "custom"]),
  assumptions: z.strictObject({
    switchTo: z.enum(["benchmark-match", "quality-setting"]),
    routedShare: z.number().min(0).max(0.9),
    inputTrim: z.number().min(0).max(0.9),
    outputTrim: z.number().min(0).max(0.9),
  }),
  /** Line names by line ID. Left out of the report unless includeNames is true. */
  names: z.record(z.string().max(64), z.string().max(MAX_LABEL_LENGTH)).optional(),
  includeNames: z.boolean(),
});

export type ReportRequest = z.infer<typeof reportRequestSchema>;

/** A generous ceiling for ten lines with names. Anything larger is refused before parsing. */
export const MAX_REPORT_REQUEST_BYTES = 16_000;

export { MAX_LINES };

/** Removes control and formatting characters, collapses spaces and trims, so a name cannot break the page or the preview text. */
export function cleanName(value: string): string {
  return value
    .normalize("NFKC")
    .replace(/[\p{Cc}\p{Cf}]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_LABEL_LENGTH);
}
