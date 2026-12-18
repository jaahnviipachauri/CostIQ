import { z } from "zod";
import type { PublicReport } from "./snapshot";

export const SPEND_BANDS = {
  "under-1k": "Under $1,000 a month",
  "1k-10k": "$1,000 to $10,000 a month",
  "10k-50k": "$10,000 to $50,000 a month",
  "50k-plus": "Over $50,000 a month",
  "not-sure": "Not sure",
} as const;

export const INTERESTS = {
  "reduce-spend": "Reducing LLM API spending",
  "model-selection": "Model selection and evaluation",
  infrastructure: "AI infrastructure optimisation",
  routing: "Intelligent model routing",
  enterprise: "Enterprise AI infrastructure",
  other: "Other",
} as const;

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters.`)
    .transform((value) => value || undefined)
    .optional();

/** Only a name, a work email and consent are required: enough for Meterline to reply, nothing more. */
export const leadSchema = z.strictObject({
  name: z.string().trim().min(1, "Enter your name.").max(100, "Keep this under 100 characters."),
  email: z.string().trim().toLowerCase().max(200).pipe(z.email("Enter an email address like name@company.com.")),
  company: optional(120),
  role: optional(80),
  monthlySpend: z.enum(Object.keys(SPEND_BANDS) as [keyof typeof SPEND_BANDS]).optional(),
  interest: z.enum(Object.keys(INTERESTS) as [keyof typeof INTERESTS]).optional(),
  message: optional(1_000),
  consent: z.literal(true, "Tick the box so Meterline may contact you."),
  reportId: z.string().max(32).optional(),
  /** Left empty by people; filled by bots that fill every field. */
  website: z.string().max(200).optional(),
});

export type LeadInput = z.input<typeof leadSchema>;
export type Lead = z.output<typeof leadSchema>;

/**
 * Facts from the linked report that help Meterline decide how to reply. These are figures from the report
 * itself, not a score: COSTIQ does not rank or grade leads.
 */
export interface LeadContext {
  reportReference: string;
  monthlySpend: number;
  annualSaving: number;
  savingShare: number;
  workloads: number;
  providers: string[];
  opportunities: string[];
}

export function leadContextFrom(report: PublicReport, reference: string): LeadContext {
  return {
    reportReference: reference,
    monthlySpend: report.totals.monthly,
    annualSaving: report.totals.annualSaving,
    savingShare: report.totals.savingShare,
    workloads: report.lines.length,
    providers: [...new Set(report.lines.map((line) => line.provider))],
    opportunities: report.strategies.filter((item) => item.monthlySaving > 0.005).map((item) => item.title),
  };
}
