import type { IntakeFailure } from "@/lib/intake/service";
import { MAX_DESCRIPTION_LENGTH } from "@/lib/workload/limits";

export type IntakeProblem = IntakeFailure | "network";

const FORM_FALLBACK = "You can also fill in the form below.";

export const INTAKE_MESSAGES: Record<IntakeProblem, string> = {
  disabled: `Plain-English entry is switched off on this server. ${FORM_FALLBACK}`,
  empty: "Add a little more detail, such as the model, requests per month and tokens per request.",
  "too-long": `Keep the description under ${MAX_DESCRIPTION_LENGTH.toLocaleString("en-US")} characters.`,
  "rate-limited": `You have analysed 10 descriptions in the last hour. Try again later. ${FORM_FALLBACK}`,
  budget: `Today's AI budget for all visitors is used up. Try again tomorrow. ${FORM_FALLBACK}`,
  timeout: `The AI took longer than 12 seconds, so we stopped waiting. Try again. ${FORM_FALLBACK}`,
  provider: `The AI service returned an error. Try again in a moment. ${FORM_FALLBACK}`,
  invalid: `The AI's answer did not pass our checks, so we did not use it. Try rephrasing. ${FORM_FALLBACK}`,
  unclear: "We could not find an AI workload in that description. Mention the model, how many requests a month and the tokens per request.",
  network: "We could not reach the server. Check your connection and try again.",
};
