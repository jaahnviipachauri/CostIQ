import { CATALOG_VERSION } from "@/lib/catalog/models";
import { catalogueFromCatalog } from "@/lib/optimise/catalogue";
import { createReport } from "@/lib/server/report-handlers";
import { createRateLimiter } from "@/lib/server/rate-limit";
import { getStore } from "@/lib/server/store";

/** 20 reports an hour from one address, counted across every server copy once Supabase is set up. */
const limiter = createRateLimiter({ scope: "reports", limit: 20, windowMs: 60 * 60 * 1_000 });
const catalogue = catalogueFromCatalog();

export async function POST(request: Request): Promise<Response> {
  return createReport(request, { store: getStore(), limiter, catalogue, catalogVersion: CATALOG_VERSION });
}
