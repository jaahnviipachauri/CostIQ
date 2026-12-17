import "server-only";
import { findModel } from "@/lib/catalog/models";

export const DEFAULT_INTAKE_MODEL = "claude-haiku-5-5";
const SUPPORTED_PROVIDERS = new Set(["anthropic"]);

export type IntakeEnv =
  | { state: "ready"; provider: "anthropic"; apiKey: string; model: string; inputPerM: number; outputPerM: number }
  | { state: "off"; why: "no-key" | "unsupported-provider" | "unpriced-model" | "no-spend-cap" };

/**
 * Reads AI_PROVIDER, AI_API_KEY and AI_MODEL. The model must be in our own catalogue, because
 * the daily budget is enforced with its price. The live site stays off until the shared,
 * database-backed spending cap exists: the in-memory guard only protects one server process.
 */
export function readIntakeEnv(source: Record<string, string | undefined> = process.env): IntakeEnv {
  const apiKey = source.AI_API_KEY?.trim();
  if (!apiKey) return { state: "off", why: "no-key" };

  const provider = (source.AI_PROVIDER?.trim() || "anthropic").toLowerCase();
  if (!SUPPORTED_PROVIDERS.has(provider)) return { state: "off", why: "unsupported-provider" };

  const model = findModel(source.AI_MODEL?.trim() || DEFAULT_INTAKE_MODEL);
  if (!model || model.provider !== "Anthropic") return { state: "off", why: "unpriced-model" };

  if (source.VERCEL_ENV === "production") return { state: "off", why: "no-spend-cap" };

  return { state: "ready", provider: "anthropic", apiKey, model: model.id, inputPerM: model.inputPerM, outputPerM: model.outputPerM };
}
