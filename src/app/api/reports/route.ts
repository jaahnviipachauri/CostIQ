import { CATALOG_VERSION } from "@/lib/catalog/models";
import { catalogueFromCatalog } from "@/lib/optimise/catalogue";
import { SlidingWindowLimiter } from "@/lib/server/memory-limits";
import { createReport } from "@/lib/server/report-handlers";
import { getStore } from "@/lib/server/store";

/** 20 reports an hour from one address. In memory, so it protects one server process only. */
const limiter = new SlidingWindowLimiter(20, 60 * 60 * 1_000);
const catalogue = catalogueFromCatalog();

export async function POST(request: Request): Promise<Response> {
  return createReport(request, { store: getStore(), limiter, catalogue, catalogVersion: CATALOG_VERSION });
}
