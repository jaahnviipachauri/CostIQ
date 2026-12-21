import { readEmailEnv } from "@/lib/server/email";
import { emailReport } from "@/lib/server/report-handlers";
import { createRateLimiter } from "@/lib/server/rate-limit";
import { getStore } from "@/lib/server/store";

/** 5 emails an hour from one address, so the form cannot be used to flood an inbox. Counted across every server copy once Supabase is set up. */
const limiter = createRateLimiter({ scope: "report-email", limit: 5, windowMs: 60 * 60 * 1_000 });

export async function POST(request: Request, { params }: { params: Promise<{ reportId: string }> }): Promise<Response> {
  const { reportId } = await params;
  return emailReport(request, reportId, { store: getStore(), email: readEmailEnv(), limiter });
}
