import { SlidingWindowLimiter } from "@/lib/server/memory-limits";
import { submitLead } from "@/lib/server/report-handlers";
import { getStore } from "@/lib/server/store";

/** 5 requests an hour from one address. */
const limiter = new SlidingWindowLimiter(5, 60 * 60 * 1_000);

export async function POST(request: Request): Promise<Response> {
  return submitLead(request, { store: getStore(), limiter });
}
