import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Lead, LeadContext } from "@/lib/report/lead";
import { publicReportSchema, type PublicReport } from "@/lib/report/snapshot";
import { getDatabase } from "./db";

/** A stored lead. Never returned by any route; only Meterline reads these, from the database. */
export interface LeadRecord {
  id: string;
  createdAt: string;
  dedupeKey: string;
  lead: Omit<Lead, "website" | "consent">;
  consentAt: string;
  context: LeadContext | null;
}

export interface Store {
  kind: "supabase" | "local" | "memory";
  /** Saves a new report. Throws if the ID is already taken; there is no way to change or delete one. */
  createReport(report: PublicReport): Promise<void>;
  /** The public snapshot only, parsed against its schema, or null. */
  getReport(id: string): Promise<PublicReport | null>;
  /** True when a lead with this key arrived since the given time. */
  hasRecentLead(dedupeKey: string, since: Date): Promise<boolean>;
  createLead(record: LeadRecord): Promise<void>;
}

/** The public serializer: whatever a backend returns, only a snapshot that passes the public schema leaves this module. */
export function toPublicReport(stored: unknown): PublicReport | null {
  const parsed = publicReportSchema.safeParse(stored);
  return parsed.success ? parsed.data : null;
}

export function memoryStore(): Store {
  const reports = new Map<string, unknown>();
  const leads: LeadRecord[] = [];
  return {
    kind: "memory",
    async createReport(report) {
      if (reports.has(report.id)) throw new Error("Report ID already taken");
      reports.set(report.id, structuredClone(report));
    },
    async getReport(id) {
      return reports.has(id) ? toPublicReport(structuredClone(reports.get(id))) : null;
    },
    async hasRecentLead(dedupeKey, since) {
      return leads.some((lead) => lead.dedupeKey === dedupeKey && new Date(lead.createdAt) >= since);
    },
    async createLead(record) {
      leads.push(structuredClone(record));
    },
  };
}

/**
 * For running COSTIQ on one machine: reports and leads as JSON files in a folder. Not public hosting:
 * it lives and dies with that machine's disk, which is why it is used only when LOCAL_DATA_DIR is set
 * or in `next dev`.
 */
export function localStore(dir: string): Store {
  const reportsDir = path.join(dir, "reports");
  const leadsDir = path.join(dir, "leads");
  const reportPath = (id: string) => path.join(reportsDir, `${id}.json`);
  const leadPath = (key: string) => path.join(leadsDir, `${key}.json`);
  return {
    kind: "local",
    async createReport(report) {
      await mkdir(reportsDir, { recursive: true });
      // "wx" fails if the file exists, so a report is never overwritten.
      await writeFile(reportPath(report.id), JSON.stringify(report), { flag: "wx", mode: 0o600 });
    },
    async getReport(id) {
      try {
        return toPublicReport(JSON.parse(await readFile(reportPath(id), "utf8")));
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
        throw error;
      }
    },
    async hasRecentLead(dedupeKey, since) {
      try {
        const record = JSON.parse(await readFile(leadPath(dedupeKey), "utf8")) as LeadRecord;
        return new Date(record.createdAt) >= since;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return false;
        throw error;
      }
    },
    async createLead(record) {
      await mkdir(leadsDir, { recursive: true });
      await writeFile(leadPath(record.dedupeKey), JSON.stringify(record), { mode: 0o600 });
    },
  };
}

/** Tables and policies are in supabase/migrations. Row level security is on with no policies, so only this server key can read or write. */
export function supabaseStore(db: SupabaseClient): Store {
  return {
    kind: "supabase",
    async createReport(report) {
      const { error } = await db.from("reports").insert({ id: report.id, snapshot: report, created_at: report.createdAt });
      if (error) throw new Error(`Could not save the report (${error.code ?? "unknown"})`);
    },
    async getReport(id) {
      const { data, error } = await db.from("reports").select("snapshot").eq("id", id).maybeSingle();
      if (error) throw new Error(`Could not read the report (${error.code ?? "unknown"})`);
      return data ? toPublicReport(data.snapshot) : null;
    },
    async hasRecentLead(dedupeKey, since) {
      const { count, error } = await db
        .from("leads")
        .select("id", { count: "exact", head: true })
        .eq("dedupe_key", dedupeKey)
        .gte("created_at", since.toISOString());
      if (error) throw new Error(`Could not check for an earlier request (${error.code ?? "unknown"})`);
      return (count ?? 0) > 0;
    },
    async createLead(record) {
      const { lead } = record;
      const { error } = await db.from("leads").insert({
        id: record.id,
        created_at: record.createdAt,
        dedupe_key: record.dedupeKey,
        name: lead.name,
        email: lead.email,
        company: lead.company ?? null,
        role: lead.role ?? null,
        monthly_spend: lead.monthlySpend ?? null,
        interest: lead.interest ?? null,
        message: lead.message ?? null,
        report_id: lead.reportId ?? null,
        consent_at: record.consentAt,
        context: record.context,
      });
      if (error) throw new Error(`Could not save the request (${error.code ?? "unknown"})`);
    },
  };
}

let cached: Store | null | undefined;

/**
 * Supabase when SUPABASE_URL and SUPABASE_SECRET_KEY are set. Otherwise a local folder, but only in
 * `next dev` (./.data) or when LOCAL_DATA_DIR names one. Otherwise null: sharing and the contact form say
 * they are not set up, rather than pretending to save.
 */
export function getStore(env: Record<string, string | undefined> = process.env): Store | null {
  if (cached !== undefined) return cached;
  const db = getDatabase();
  if (db) cached = supabaseStore(db);
  else if (env.LOCAL_DATA_DIR) cached = localStore(path.resolve(env.LOCAL_DATA_DIR));
  else if (env.NODE_ENV === "development") cached = localStore(path.resolve(".data"));
  else cached = null;
  return cached;
}
