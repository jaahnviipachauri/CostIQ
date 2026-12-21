import { submitLead } from "@/lib/server/report-handlers";
import { createRateLimiter } from "@/lib/server/rate-limit";
import { getStore } from "@/lib/server/store";

/** 5 requests an hour from one address, counted across every server copy once Supabase is set up. */
const limiter = createRateLimiter({ scope: "leads", limit: 5, windowMs: 60 * 60 * 1_000 });

export async function POST(request: Request): Promise<Response> {
  return submitLead(request, { store: getStore(), limiter });
}
