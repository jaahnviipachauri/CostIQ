import "server-only";
import { cache } from "react";
import { isReportId } from "@/lib/report/id";
import type { PublicReport } from "@/lib/report/snapshot";
import { getStore } from "./store";

export type LoadedReport =
  | { state: "found"; report: PublicReport }
  | { state: "missing" }
  | { state: "not-configured" };

/** One read per request, shared by the page, its metadata and its preview image. */
export const loadReport = cache(async (id: string): Promise<LoadedReport> => {
  if (!isReportId(id)) return { state: "missing" };
  const store = getStore();
  if (!store) return { state: "not-configured" };
  const report = await store.getReport(id);
  return report ? { state: "found", report } : { state: "missing" };
});
