import { MAX_DESCRIPTION_LENGTH } from "@/lib/workload/limits";
import { parseIntake, type IntakeLine } from "./schema";

export const INTAKE_TIMEOUT_MS = 12_000;
/** Shorter text cannot describe a workload, so it is refused before any model call. */
export const MIN_DESCRIPTION_LENGTH = 10;

export type IntakeFailure =
  | "disabled"
  | "empty"
  | "too-long"
  | "rate-limited"
  | "budget"
  | "timeout"
  | "provider"
  | "invalid"
  | "unclear";

export type IntakeResult = { ok: true; lines: IntakeLine[]; notes: string[] } | { ok: false; reason: IntakeFailure };

export interface IntakeDeps {
  /** The most one call can cost, in millionths of a dollar. Reserved before the call. */
  worstCaseMicros: number;
  complete(description: string, signal: AbortSignal): Promise<{ raw: unknown; costMicros: number }>;
  takeRateLimit(scope: "intake", ipHash: string): Promise<boolean>;
  /** Returns null when the daily budget cannot cover the reservation, or cannot be checked. */
  reserve(costMicros: number): Promise<string | null>;
  settle(reservationId: string, actualMicros: number): Promise<void>;
}

const fail = (reason: IntakeFailure): IntakeResult => ({ ok: false, reason });

class TimedOut extends Error {}

/**
 * Runs one description through the model with every guard in order: length, rate limit,
 * budget reservation, a single attempt with a time limit, then strict validation.
 */
export async function runIntake(
  description: string,
  ipHash: string,
  deps: IntakeDeps,
  { timeoutMs = INTAKE_TIMEOUT_MS }: { timeoutMs?: number } = {},
): Promise<IntakeResult> {
  const text = description.trim();
  if (text.length < MIN_DESCRIPTION_LENGTH) return fail("empty");
  if (description.length > MAX_DESCRIPTION_LENGTH) return fail("too-long");
  if (!(await deps.takeRateLimit("intake", ipHash))) return fail("rate-limited");

  const reservation = await deps.reserve(deps.worstCaseMicros);
  if (!reservation) return fail("budget");

  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new TimedOut());
    }, timeoutMs);
  });

  try {
    const { raw, costMicros } = await Promise.race([deps.complete(text, controller.signal), deadline]);
    await deps.settle(reservation, costMicros);
    return parseIntake(raw);
  } catch (error) {
    // The provider may still bill a call we stopped waiting for, so a timeout keeps the full reservation.
    if (error instanceof TimedOut) return fail("timeout");
    await deps.settle(reservation, 0);
    return fail("provider");
  } finally {
    clearTimeout(timer);
  }
}
