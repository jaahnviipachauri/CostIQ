import { createHash } from "node:crypto";
import { z } from "zod";
import { runIntake, type IntakeFailure, type IntakeResult } from "@/lib/intake/service";
import { anthropicComplete, worstCaseMicros } from "@/lib/server/anthropic-intake";
import { readIntakeEnv } from "@/lib/server/intake-env";
import { DailyBudget, SlidingWindowLimiter } from "@/lib/server/memory-limits";
import { MAX_DESCRIPTION_LENGTH } from "@/lib/workload/limits";

const INTAKE_PER_IP_PER_HOUR = 10;
/** $2 a day across all visitors, in millionths of a dollar. */
const DAILY_AI_BUDGET_MICROS = 2_000_000;
/** Room for JSON quoting and escapes around the longest allowed description. */
const MAX_BODY_BYTES = MAX_DESCRIPTION_LENGTH * 6 + 256;

const limiter = new SlidingWindowLimiter(INTAKE_PER_IP_PER_HOUR, 60 * 60 * 1_000);
const budget = new DailyBudget(DAILY_AI_BUDGET_MICROS);

const bodySchema = z.strictObject({ description: z.string() });

const STATUS: Record<IntakeFailure, number> = {
  disabled: 503,
  empty: 422,
  "too-long": 413,
  "rate-limited": 429,
  budget: 503,
  timeout: 504,
  provider: 502,
  invalid: 502,
  unclear: 422,
};

const reply = (result: IntakeResult) =>
  Response.json(result, { status: result.ok ? 200 : STATUS[result.reason], headers: { "Cache-Control": "no-store" } });

function visitorHash(request: Request): string {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  return createHash("sha256").update(ip).digest("hex");
}

export async function POST(request: Request): Promise<Response> {
  const env = readIntakeEnv();
  if (env.state === "off") return reply({ ok: false, reason: "disabled" });

  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) return reply({ ok: false, reason: "too-long" });
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return reply({ ok: false, reason: "too-long" });

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply({ ok: false, reason: "empty" });
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return reply({ ok: false, reason: "empty" });

  const result = await runIntake(parsed.data.description, visitorHash(request), {
    worstCaseMicros: worstCaseMicros(env),
    complete: anthropicComplete(env),
    takeRateLimit: async (_scope, ipHash) => limiter.take(ipHash),
    reserve: async (costMicros) => budget.reserve(costMicros),
    settle: async (id, actualMicros) => budget.settle(id, actualMicros),
  });
  return reply(result);
}
