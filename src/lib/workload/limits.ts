export const TASK_TYPES = ["chat", "classification", "summarisation", "code", "rag", "agentic"] as const;
export const QUALITIES = ["frontier", "good-enough", "cheapest"] as const;

export type TaskType = (typeof TASK_TYPES)[number];
export type Quality = (typeof QUALITIES)[number];

export const MAX_LINES = 10;
export const MAX_LABEL_LENGTH = 60;
export const MAX_DESCRIPTION_LENGTH = 2_000;

export const COUNT_LIMITS = {
  requestsPerMonth: { min: 1, max: 1_000_000_000 },
  inputTokens: { min: 1, max: 2_000_000 },
  outputTokens: { min: 0, max: 200_000 },
} as const;

export const TASK_NAMES: Record<TaskType, string> = {
  chat: "Chat",
  classification: "Classification or extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG or Q&A",
  agentic: "Agentic or multi-step",
};

export const QUALITY_NAMES: Record<Quality, string> = {
  frontier: "Must stay frontier",
  "good-enough": "Good enough is fine",
  cheapest: "Cheapest that works",
};
