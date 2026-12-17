import type { TaskType } from "@/lib/workload/limits";
import { MODELS } from "./models";
import type { Model, Tier, TierPlacement, TierTable } from "./types";

export const BENCHMARKS_CHECKED_ON = "2026-12-16";

interface Scores {
  /** Reasoning setting Artificial Analysis published. Medium is used wherever it exists. */
  setting: "medium" | "high" | "max" | "single";
  intelligence: number;
  documents: number;
  terminal: number;
  automation: number;
}

/** Artificial Analysis results. Intelligence is an index; the others are the share of work completed. */
export const SCORES: Partial<Record<string, Scores>> = {
  "gpt-6.3-astra": { setting: "medium", intelligence: 57.2, documents: 0.324, terminal: 0.606, automation: 0.723 },
  "gpt-6.2-sol": { setting: "medium", intelligence: 52.4, documents: 0.292, terminal: 0.535, automation: 0.703 },
  "gpt-6.1-terra": { setting: "medium", intelligence: 38.1, documents: 0.284, terminal: 0.318, automation: 0.578 },
  "gpt-6-luna": { setting: "medium", intelligence: 18.5, documents: 0.138, terminal: 0.025, automation: 0.405 },
  "claude-fable-5-2": { setting: "medium", intelligence: 56.3, documents: 0.238, terminal: 0.545, automation: 0.688 },
  "claude-opus-5-5": { setting: "medium", intelligence: 48.3, documents: 0.256, terminal: 0.53, automation: 0.612 },
  "claude-sonnet-5-5": { setting: "medium", intelligence: 30.9, documents: 0.202, terminal: 0.303, automation: 0.549 },
  "claude-haiku-5-5": { setting: "medium", intelligence: 24.6, documents: 0.152, terminal: 0.152, automation: 0.286 },
  "gemini-4-carbon": { setting: "medium", intelligence: 58.4, documents: 0.296, terminal: 0.616, automation: 0.776 },
  "gemini-4-neon": { setting: "medium", intelligence: 54.9, documents: 0.328, terminal: 0.551, automation: 0.778 },
  "gemini-4-hydrogen": { setting: "medium", intelligence: 41.1, documents: 0.328, terminal: 0.283, automation: 0.72 },
  "gemini-3.5-flash-lite": { setting: "single", intelligence: 11.7, documents: 0.136, terminal: 0.01, automation: 0.25 },
  "mistral-large-4": { setting: "medium", intelligence: 23.1, documents: 0.168, terminal: 0.227, automation: 0.528 },
  "mistral-small-4": { setting: "single", intelligence: 4.3, documents: 0, terminal: 0, automation: 0.01 },
  "deepseek-v4-pro": { setting: "high", intelligence: 20.8, documents: 0.104, terminal: 0.061, automation: 0.462 },
  "deepseek-flash": { setting: "max", intelligence: 40.6, documents: 0.228, terminal: 0.53, automation: 0.734 },
  "together-kimi-k3.1-pro": { setting: "single", intelligence: 46.6, documents: 0.314, terminal: 0.682, automation: 0.733 },
  "together-step-5": { setting: "single", intelligence: 40.4, documents: 0.178, terminal: 0.444, automation: 0.655 },
  "together-glm-5.3-flash": { setting: "max", intelligence: 27.7, documents: 0.154, terminal: 0.328, automation: 0.604 },
};

interface TaskRule {
  metric: Exclude<keyof Scores, "setting">;
  benchmark: string;
  url: string;
  /** Minimum score for each tier, and the floor below which a model is never recommended. */
  frontier: number;
  capable: number;
  floor: number;
  why: string;
}

const EVALUATIONS = "https://artificialanalysis.ai/evaluations";

export const TASK_RULES: Record<TaskType, TaskRule> = {
  chat: {
    metric: "intelligence",
    benchmark: "Artificial Analysis Intelligence Index v5.0.2",
    url: `${EVALUATIONS}/artificial-analysis-intelligence-index`,
    frontier: 45,
    capable: 20,
    floor: 4,
    why: "Chat is open-ended, so a broad index is the closest public proxy.",
  },
  classification: {
    metric: "intelligence",
    benchmark: "Artificial Analysis Intelligence Index v5.0.2",
    url: `${EVALUATIONS}/artificial-analysis-intelligence-index`,
    frontier: 45,
    capable: 10,
    floor: 4,
    why: "Tagging and extraction are narrower than chat, so the capable bar is lower.",
  },
  summarisation: {
    metric: "documents",
    benchmark: "GDP.pdf",
    url: `${EVALUATIONS}/gdp-pdf`,
    frontier: 0.23,
    capable: 0.13,
    floor: 0.05,
    why: "GDP.pdf grades written answers grounded in long documents.",
  },
  code: {
    metric: "terminal",
    benchmark: "Terminal-Bench 4.1",
    url: `${EVALUATIONS}/terminalbench-4-1`,
    frontier: 0.5,
    capable: 0.15,
    floor: 0.02,
    why: "Tasks pass only if every automated test passes.",
  },
  rag: {
    metric: "documents",
    benchmark: "GDP.pdf",
    url: `${EVALUATIONS}/gdp-pdf`,
    frontier: 0.23,
    capable: 0.13,
    floor: 0.05,
    why: "GDP.pdf tests answering from supplied documents, which is the core of RAG.",
  },
  agentic: {
    metric: "automation",
    benchmark: "AutomationBench-AA",
    url: `${EVALUATIONS}/automationbench-aa`,
    frontier: 0.6,
    capable: 0.4,
    floor: 0.2,
    why: "It measures multi-step work across simulated business apps.",
  },
};

const OPENAI_DEPRECATIONS = "https://developers.openai.com/api/docs/deprecations";
const MAX_SETTING_CAP =
  "Only its maximum reasoning setting is published, which flatters it against models measured at medium, so it is capped at tier 2.";

function tierFor(score: number, rule: TaskRule, setting: Scores["setting"]): Tier {
  if (score < rule.capable) return 3;
  return score >= rule.frontier && setting !== "max" ? 1 : 2;
}

function place(model: Model, rule: TaskRule): TierPlacement {
  if (model.retiresOn) {
    return {
      tier: 3,
      recommendable: false,
      evidence: `OpenAI shuts this model down on ${model.retiresOn} and names GPT-6 Luna as its replacement.`,
      sourceUrl: OPENAI_DEPRECATIONS,
      judgment: "Placed no higher than the replacement its own provider recommends.",
    };
  }
  const scores = SCORES[model.id];
  if (!scores) {
    return {
      tier: 3,
      recommendable: false,
      evidence: `No ${rule.benchmark} result we rely on is published.`,
      sourceUrl: rule.url,
      judgment: "Without evidence, we price this model but never recommend it.",
    };
  }
  const score = scores[rule.metric];
  const shown = rule.metric === "intelligence" ? String(score) : `${(score * 100).toFixed(1)}%`;
  const setting = scores.setting === "single" ? "the only published setting" : `${scores.setting} reasoning`;
  const capped = scores.setting === "max" && score >= rule.frontier;
  return {
    tier: tierFor(score, rule, scores.setting),
    recommendable: score >= rule.floor,
    evidence: `${rule.benchmark}: ${shown} at ${setting}.`,
    sourceUrl: rule.url,
    score,
    ...(capped ? { judgment: MAX_SETTING_CAP } : {}),
  };
}

function placeAll(rule: TaskRule): Partial<Record<string, TierPlacement>> {
  return Object.fromEntries(MODELS.map((model) => [model.id, place(model, rule)]));
}

export const TIERS: TierTable = {
  chat: placeAll(TASK_RULES.chat),
  classification: placeAll(TASK_RULES.classification),
  summarisation: placeAll(TASK_RULES.summarisation),
  code: placeAll(TASK_RULES.code),
  rag: placeAll(TASK_RULES.rag),
  agentic: placeAll(TASK_RULES.agentic),
};
