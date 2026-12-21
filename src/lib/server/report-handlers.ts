import "server-only";
import { createHash, randomUUID } from "node:crypto";
import type { OptimiseCatalogue } from "@/lib/optimise/types";
import { buildReport } from "@/lib/report/build";
import { isReportId, newReportId, reportReference } from "@/lib/report/id";
import { leadContextFrom, leadSchema } from "@/lib/report/lead";
import { MAX_REPORT_REQUEST_BYTES, reportRequestSchema } from "@/lib/report/request";
import { z } from "zod";
import { reportEmail, sendWithResend, type EmailEnv } from "./email";
import type { Store } from "./store";
import { publicOrigin, readJson, visitorHash } from "./visitor";

const NO_STORE = { "Cache-Control": "no-store" };
const json = (body: unknown, status: number, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { ...NO_STORE, ...headers } });

export const reportPath = (id: string) => `/report/${id}`;

interface Limiter {
  /** Shared across server copies when Supabase is set up; see rate-limit.ts. */
  take(key: string): boolean | Promise<boolean>;
}

export interface CreateDeps {
  store: Store | null;
  limiter: Limiter;
  catalogue: OptimiseCatalogue;
  catalogVersion: string;
  now?: () => Date;
  newId?: () => string;
}

/** POST /api/reports: validate, recompute on the server, freeze, store, and return the public link. */
export async function createReport(request: Request, deps: CreateDeps): Promise<Response> {
  if (!deps.store) return json({ ok: false, reason: "not-configured" }, 503);
  if (!(await deps.limiter.take(visitorHash(request)))) return json({ ok: false, reason: "rate-limited" }, 429, { "Retry-After": "3600" });

  const read = await readJson(request, MAX_REPORT_REQUEST_BYTES);
  if (!read.ok) return json({ ok: false, reason: read.reason }, read.reason === "too-large" ? 413 : 400);
  const parsed = reportRequestSchema.safeParse(read.body);
  if (!parsed.success) return json({ ok: false, reason: "invalid" }, 400);

  const id = (deps.newId ?? newReportId)();
  const built = buildReport(parsed.data, deps.catalogue, {
    id,
    createdAt: (deps.now ?? (() => new Date()))(),
    catalogVersion: deps.catalogVersion,
  });
  if (!built.ok) return json({ ok: false, reason: built.reason }, 422);

  try {
    await deps.store.createReport(built.report);
  } catch {
    // No request details are logged: the body holds the visitor's workload.
    console.error("Report could not be saved");
    return json({ ok: false, reason: "storage" }, 500);
  }
  const path = reportPath(id);
  return json({ ok: true, id, reference: reportReference(id), path, url: `${publicOrigin(request)}${path}` }, 201);
}

/** GET /api/reports/[id]: the public snapshot and nothing else. */
export async function readReport(id: string, store: Store | null): Promise<Response> {
  if (!isReportId(id)) return json({ ok: false, reason: "invalid-id" }, 400);
  if (!store) return json({ ok: false, reason: "not-configured" }, 503);
  try {
    const report = await store.getReport(id);
    if (!report) return json({ ok: false, reason: "not-found" }, 404);
    return json({ ok: true, report }, 200, { "X-Robots-Tag": "noindex" });
  } catch {
    console.error("Report could not be read");
    return json({ ok: false, reason: "storage" }, 500);
  }
}

const emailSchema = z.strictObject({ to: z.string().trim().toLowerCase().max(200).pipe(z.email()) });

export interface EmailDeps {
  store: Store | null;
  email: EmailEnv | null;
  limiter: Limiter;
  send?: typeof sendWithResend;
}

/** POST /api/reports/[id]/email: sends the report link to one address. Says "sent" only after Resend confirms. */
export async function emailReport(request: Request, id: string, deps: EmailDeps): Promise<Response> {
  if (!isReportId(id)) return json({ ok: false, reason: "invalid-id" }, 400);
  if (!deps.email) return json({ ok: false, reason: "not-configured" }, 503);
  if (!deps.store) return json({ ok: false, reason: "not-configured" }, 503);
  if (!(await deps.limiter.take(visitorHash(request)))) return json({ ok: false, reason: "rate-limited" }, 429, { "Retry-After": "3600" });

  const read = await readJson(request, 1_000);
  if (!read.ok) return json({ ok: false, reason: "invalid" }, 400);
  const parsed = emailSchema.safeParse(read.body);
  if (!parsed.success) return json({ ok: false, reason: "invalid-email" }, 400);

  let report;
  try {
    report = await deps.store.getReport(id);
  } catch {
    return json({ ok: false, reason: "storage" }, 500);
  }
  if (!report) return json({ ok: false, reason: "not-found" }, 404);

  const message = reportEmail(report, `${publicOrigin(request)}${reportPath(id)}`);
  const result = await (deps.send ?? sendWithResend)(deps.email, { to: parsed.data.to, ...message });
  if (!result.ok) return json({ ok: false, reason: result.reason }, result.reason === "timeout" ? 504 : 502);
  return json({ ok: true }, 200);
}

export interface LeadDeps {
  store: Store | null;
  limiter: Limiter;
  now?: () => Date;
}

const DEDUPE_WINDOW_MS = 24 * 60 * 60 * 1_000;

/** POST /api/leads: validates and stores a consultation request. Lead records are never returned by any route. */
export async function submitLead(request: Request, deps: LeadDeps): Promise<Response> {
  if (!deps.store) return json({ ok: false, reason: "not-configured" }, 503);
  if (!(await deps.limiter.take(visitorHash(request)))) return json({ ok: false, reason: "rate-limited" }, 429, { "Retry-After": "3600" });

  const read = await readJson(request, 8_000);
  if (!read.ok) return json({ ok: false, reason: read.reason }, read.reason === "too-large" ? 413 : 400);
  const parsed = leadSchema.safeParse(read.body);
  if (!parsed.success) {
    const fields = Object.fromEntries(parsed.error.issues.map((issue) => [String(issue.path[0] ?? "form"), issue.message]));
    return json({ ok: false, reason: "invalid", fields }, 400);
  }
  const { website, consent, ...lead } = parsed.data;
  if (website || consent !== true) return json({ ok: false, reason: "invalid", fields: {} }, 400);
  if (lead.reportId !== undefined && !isReportId(lead.reportId)) return json({ ok: false, reason: "invalid", fields: {} }, 400);

  const now = (deps.now ?? (() => new Date()))();
  const dedupeKey = createHash("sha256").update(`${lead.email}|${lead.reportId ?? ""}`).digest("hex");
  try {
    if (await deps.store.hasRecentLead(dedupeKey, new Date(now.getTime() - DEDUPE_WINDOW_MS))) {
      return json({ ok: true, duplicate: true }, 200);
    }
    const report = lead.reportId ? await deps.store.getReport(lead.reportId) : null;
    await deps.store.createLead({
      id: randomUUID(),
      createdAt: now.toISOString(),
      dedupeKey,
      lead,
      consentAt: now.toISOString(),
      context: report ? leadContextFrom(report, reportReference(report.id)) : null,
    });
  } catch {
    // The lead's details are never logged.
    console.error("Consultation request could not be saved");
    return json({ ok: false, reason: "storage" }, 500);
  }
  return json({ ok: true, duplicate: false }, 201);
}
