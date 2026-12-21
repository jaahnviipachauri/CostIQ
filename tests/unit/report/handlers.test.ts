import { mkdtemp, readFile, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { buildReport } from "@/lib/report/build";
import { isReportId, newReportId, reportReference } from "@/lib/report/id";
import type { PublicReport } from "@/lib/report/snapshot";
import type { OptimiseCatalogue } from "@/lib/optimise/types";
import { allow, catalogue, deny, post, reportRequest } from "./helpers";

vi.mock("server-only", () => ({}));

const { createReport, readReport, submitLead, emailReport } = await import("@/lib/server/report-handlers");
const { localStore, memoryStore } = await import("@/lib/server/store");
const { readEmailEnv, sendWithResend } = await import("@/lib/server/email");

const ORIGIN = "https://costiq.test";
const deps = (store = memoryStore()) => ({ store, limiter: allow, catalogue, catalogVersion: "2026-12-16" });

async function makeReport(store = memoryStore(), body: unknown = reportRequest()) {
  const response = await createReport(post(`${ORIGIN}/api/reports`, body), deps(store));
  return { response, data: (await response.json()) as { ok: boolean; id: string; url: string; path: string; reference: string; reason?: string }, store };
}

describe("report IDs", () => {
  it("are 14 characters from an unambiguous alphabet, and unique", () => {
    const ids = new Set(Array.from({ length: 2_000 }, () => newReportId()));
    expect(ids.size).toBe(2_000);
    for (const id of ids) expect(isReportId(id)).toBe(true);
  });

  it("rejects anything else", () => {
    for (const bad of ["", "abc", "ABCDEFGHIJKMNP", "abcdefghijklmn", "../../etc/passwd", "abcdefghijkmnp1", 42, null]) {
      expect(isReportId(bad)).toBe(false);
    }
    expect(reportReference("7k2m9qxaabcdef")).toBe("CIQ-7K2M-9QXA");
  });
});

describe("POST /api/reports", () => {
  it("stores a snapshot and returns its public link", async () => {
    const { response, data, store } = await makeReport();
    expect(response.status).toBe(201);
    expect(isReportId(data.id)).toBe(true);
    expect(data.url).toBe(`${ORIGIN}/report/${data.id}`);
    expect(await store.getReport(data.id)).toMatchObject({ id: data.id, version: 1 });
  });

  it("ignores no client figures: extra fields are rejected", async () => {
    const { response } = await makeReport(memoryStore(), { ...reportRequest(), totals: { monthly: 1 } });
    expect(response.status).toBe(400);
  });

  it("rejects malformed and oversized requests", async () => {
    const store = memoryStore();
    expect((await createReport(post(`${ORIGIN}/api/reports`, "{not json"), deps(store))).status).toBe(400);
    expect((await createReport(post(`${ORIGIN}/api/reports`, { ...reportRequest(), lines: [] }), deps(store))).status).toBe(400);
    const huge = { ...reportRequest(), names: { "line-1": "x".repeat(20_000) } };
    expect((await createReport(post(`${ORIGIN}/api/reports`, huge), deps(store))).status).toBe(413);
  });

  it("says when storage is not configured instead of pretending", async () => {
    const response = await createReport(post(`${ORIGIN}/api/reports`, reportRequest()), { ...deps(), store: null });
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ ok: false, reason: "not-configured" });
  });

  it("rate-limits by visitor", async () => {
    const response = await createReport(post(`${ORIGIN}/api/reports`, reportRequest()), { ...deps(), limiter: deny });
    expect(response.status).toBe(429);
  });

  it("reports a storage failure without echoing the request", async () => {
    const store = { ...memoryStore(), createReport: async () => Promise.reject(new Error("db down")) };
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await createReport(post(`${ORIGIN}/api/reports`, reportRequest()), deps(store));
    expect(response.status).toBe(500);
    expect(JSON.stringify(error.mock.calls)).not.toContain("Acme");
    error.mockRestore();
  });
});

describe("GET /api/reports/[id]", () => {
  it("returns the public snapshot only", async () => {
    const { data, store } = await makeReport();
    const response = await readReport(data.id, store);
    expect(response.status).toBe(200);
    const body = (await response.json()) as { ok: boolean; report: PublicReport };
    expect(Object.keys(body)).toEqual(["ok", "report"]);
    expect(body.report.id).toBe(data.id);
  });

  it("answers 400 for a malformed ID and 404 for a missing one", async () => {
    expect((await readReport("../secrets", memoryStore())).status).toBe(400);
    expect((await readReport("abcdefghijkmnp", memoryStore())).status).toBe(404);
  });

  it("never serves a stored record that carries fields outside the public snapshot", async () => {
    const { data, store } = await makeReport();
    const report = (await store.getReport(data.id))!;
    const tampered = memoryStore();
    // A row with an email address mixed in, as a careless backend might return.
    await tampered.createReport({ ...report, email: "someone@example.com" } as unknown as PublicReport);
    const response = await readReport(data.id, tampered);
    expect(response.status).toBe(404);
    expect(await response.text()).not.toContain("someone@example.com");
  });
});

describe("historical snapshots", () => {
  it("keep their original figures after the catalogue's prices change", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "costiq-"));
    const store = localStore(dir);
    const { data } = await makeReport(store);
    const before = await store.getReport(data.id);

    const pricier: OptimiseCatalogue = {
      ...catalogue,
      models: catalogue.models.map((model) => ({ ...model, inputPerM: model.inputPerM * 2, outputPerM: model.outputPerM * 2 })),
    };
    const rebuilt = buildReport(reportRequest(), pricier, { id: data.id, createdAt: new Date(), catalogVersion: "2027-01-01" });
    expect(rebuilt.ok && rebuilt.report.totals.monthly).toBeGreaterThan(before!.totals.monthly);

    expect(await store.getReport(data.id)).toEqual(before);
  });

  it("cannot be overwritten in local storage", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "costiq-"));
    const store = localStore(dir);
    const { data } = await makeReport(store);
    const report = (await store.getReport(data.id))!;
    await expect(store.createReport({ ...report, workloadName: "changed" })).rejects.toThrow();
    expect((await store.getReport(data.id))!.workloadName).toBe(report.workloadName);
  });

  it("are read back as null when the file is not a valid snapshot", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "costiq-"));
    await mkdir(path.join(dir, "reports"), { recursive: true });
    await writeFile(path.join(dir, "reports", "abcdefghijkmnp.json"), JSON.stringify({ hello: "world" }));
    expect(await localStore(dir).getReport("abcdefghijkmnp")).toBeNull();
  });
});

const lead = (change: Record<string, unknown> = {}) => ({
  name: "Ada Lovelace",
  email: "Ada@Example.com",
  company: "Analytical Engines",
  consent: true,
  ...change,
});

describe("POST /api/leads", () => {
  it("stores a valid request with figures from the linked report", async () => {
    const { data, store } = await makeReport();
    const created = vi.spyOn(store, "createLead");
    const response = await submitLead(post(`${ORIGIN}/api/leads`, lead({ reportId: data.id, interest: "routing" })), { store, limiter: allow });
    expect(response.status).toBe(201);
    const record = created.mock.calls[0][0];
    expect(record.lead).toMatchObject({ name: "Ada Lovelace", email: "ada@example.com", interest: "routing", reportId: data.id });
    expect(record.context).toMatchObject({ reportReference: reportReference(data.id), workloads: 1, providers: ["Anthropic"] });
    expect(record.context).not.toHaveProperty("score");
  });

  it("names the fields that need fixing", async () => {
    const store = memoryStore();
    const bad = await submitLead(post(`${ORIGIN}/api/leads`, lead({ email: "not-an-email", name: "" })), { store, limiter: allow });
    expect(bad.status).toBe(400);
    const body = (await bad.json()) as { fields: Record<string, string> };
    expect(Object.keys(body.fields).sort()).toEqual(["email", "name"]);
    const noConsent = await submitLead(post(`${ORIGIN}/api/leads`, lead({ consent: false })), { store, limiter: allow });
    expect(((await noConsent.json()) as { fields: Record<string, string> }).fields).toHaveProperty("consent");
  });

  it("does not store the same request twice in a day", async () => {
    const store = memoryStore();
    const created = vi.spyOn(store, "createLead");
    const first = await submitLead(post(`${ORIGIN}/api/leads`, lead()), { store, limiter: allow });
    const second = await submitLead(post(`${ORIGIN}/api/leads`, lead({ email: "ada@example.com" })), { store, limiter: allow });
    expect(first.status).toBe(201);
    expect(await second.json()).toEqual({ ok: true, duplicate: true });
    expect(created).toHaveBeenCalledTimes(1);
  });

  it("refuses bot-filled forms, bad report IDs, rate-limited callers and missing storage", async () => {
    const store = memoryStore();
    expect((await submitLead(post(`${ORIGIN}/api/leads`, lead({ website: "http://spam" })), { store, limiter: allow })).status).toBe(400);
    expect((await submitLead(post(`${ORIGIN}/api/leads`, lead({ reportId: "../x" })), { store, limiter: allow })).status).toBe(400);
    expect((await submitLead(post(`${ORIGIN}/api/leads`, lead()), { store, limiter: deny })).status).toBe(429);
    const asyncDeny = { take: async () => false };
    expect((await submitLead(post(`${ORIGIN}/api/leads`, lead()), { store, limiter: asyncDeny })).status).toBe(429);
    expect((await submitLead(post(`${ORIGIN}/api/leads`, lead()), { store: null, limiter: allow })).status).toBe(503);
  });

  it("reports a database failure without logging the lead", async () => {
    const store = { ...memoryStore(), createLead: async () => Promise.reject(new Error("db down")) };
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await submitLead(post(`${ORIGIN}/api/leads`, lead()), { store, limiter: allow });
    expect(response.status).toBe(500);
    expect(JSON.stringify(error.mock.calls)).not.toMatch(/ada/i);
    error.mockRestore();
  });

  it("never makes the lead readable through the public report", async () => {
    const { data, store } = await makeReport();
    await submitLead(post(`${ORIGIN}/api/leads`, lead({ reportId: data.id })), { store, limiter: allow });
    const text = await (await readReport(data.id, store)).text();
    expect(text).not.toMatch(/ada|lovelace|analytical/i);
  });

  it("keeps local lead files out of the reports folder", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "costiq-"));
    const store = localStore(dir);
    await submitLead(post(`${ORIGIN}/api/leads`, lead()), { store, limiter: allow });
    const { readdir } = await import("node:fs/promises");
    const [file] = await readdir(path.join(dir, "leads"));
    expect(JSON.parse(await readFile(path.join(dir, "leads", file), "utf8")).lead.email).toBe("ada@example.com");
  });
});

describe("email", () => {
  const env = { apiKey: "re_test_placeholder", from: "COSTIQ <reports@costiq.test>" };

  it("is off unless both settings are present", () => {
    expect(readEmailEnv({})).toBeNull();
    expect(readEmailEnv({ RESEND_API_KEY: "x" })).toBeNull();
    expect(readEmailEnv({ RESEND_API_KEY: "x", REPORT_EMAIL_FROM: "a@b.c" })).toEqual({ apiKey: "x", from: "a@b.c" });
  });

  it("says not configured, and sends nothing, without a provider", async () => {
    const { data, store } = await makeReport();
    const send = vi.fn();
    const response = await emailReport(post(`${ORIGIN}/x`, { to: "a@b.co" }), data.id, { store, email: null, limiter: allow, send });
    expect(response.status).toBe(503);
    expect(send).not.toHaveBeenCalled();
  });

  it("validates the address", async () => {
    const { data, store } = await makeReport();
    const response = await emailReport(post(`${ORIGIN}/x`, { to: "nope" }), data.id, { store, email: env, limiter: allow, send: vi.fn() });
    expect(await response.json()).toEqual({ ok: false, reason: "invalid-email" });
  });

  it("claims success only when the provider confirms", async () => {
    const { data, store } = await makeReport();
    const ok = await emailReport(post(`${ORIGIN}/x`, { to: "cto@example.com" }), data.id, {
      store,
      email: env,
      limiter: allow,
      send: async () => ({ ok: true, id: "msg_1" }),
    });
    expect(ok.status).toBe(200);
    const failed = await emailReport(post(`${ORIGIN}/x`, { to: "cto@example.com" }), data.id, {
      store,
      email: env,
      limiter: allow,
      send: async () => ({ ok: false, reason: "provider" }),
    });
    expect(failed.status).toBe(502);
    expect(await failed.json()).toEqual({ ok: false, reason: "provider" });
  });

  it("treats a Resend reply without a message ID as a failure", async () => {
    const message = { to: "a@b.co", subject: "s", text: "t", html: "h" };
    const reply = (status: number, body: unknown) => async () => new Response(JSON.stringify(body), { status });
    expect(await sendWithResend(env, message, reply(200, { id: "abc" }) as typeof fetch)).toEqual({ ok: true, id: "abc" });
    expect(await sendWithResend(env, message, reply(200, {}) as typeof fetch)).toEqual({ ok: false, reason: "provider" });
    expect(await sendWithResend(env, message, reply(422, { message: "bad" }) as typeof fetch)).toEqual({ ok: false, reason: "provider" });
    const throws = (async () => {
      throw new DOMException("t", "TimeoutError");
    }) as typeof fetch;
    expect(await sendWithResend(env, message, throws)).toEqual({ ok: false, reason: "timeout" });
  });

  it("puts only the link and headline figures in the message", async () => {
    const { reportEmail } = await import("@/lib/server/email");
    const built = buildReport(reportRequest({ includeNames: true }), catalogue, { id: "abcdefghijkmnp", createdAt: new Date(), catalogVersion: "2026-12-16" });
    if (!built.ok) throw new Error("build failed");
    const message = reportEmail(built.report, `${ORIGIN}/report/abcdefghijkmnp`);
    expect(message.text).toContain(`${ORIGIN}/report/abcdefghijkmnp`);
    expect(`${message.text}${message.html}`).not.toContain("Acme");
  });
});
