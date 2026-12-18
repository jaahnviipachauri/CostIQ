import { catalogueFromCatalog } from "@/lib/optimise/catalogue";
import { SCENARIOS } from "@/lib/optimise/simulate";
import type { ReportRequest } from "@/lib/report/request";
import type { WorkloadLine } from "@/lib/workload/schema";

export const catalogue = catalogueFromCatalog();

/** A real catalogue model: report requests are checked against the live catalogue. */
export function workloadLine(change: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "line-1",
    label: "Acme support bot",
    modelId: "claude-opus-5-5",
    requestsPerMonth: 200_000,
    inputTokens: 3_000,
    outputTokens: 600,
    task: "chat",
    quality: "good-enough",
    repeatedPrefixShare: 0.6,
    batchableShare: 0.3,
    usesCaching: false,
    usesBatch: false,
    ...change,
  };
}

export function reportRequest(change: Partial<ReportRequest> = {}): ReportRequest {
  return {
    lines: [workloadLine()],
    scenario: "balanced",
    assumptions: SCENARIOS.balanced.assumptions,
    names: { "line-1": "Acme support bot" },
    includeNames: false,
    ...change,
  };
}

export const post = (url: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "203.0.113.7", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

export const allow = { take: () => true };
export const deny = { take: () => false };
