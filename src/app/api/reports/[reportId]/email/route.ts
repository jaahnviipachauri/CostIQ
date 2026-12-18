import { readEmailEnv } from "@/lib/server/email";
import { SlidingWindowLimiter } from "@/lib/server/memory-limits";
import { emailReport } from "@/lib/server/report-handlers";
import { getStore } from "@/lib/server/store";

/** 5 emails an hour from one address, so the form cannot be used to flood an inbox. */
const limiter = new SlidingWindowLimiter(5, 60 * 60 * 1_000);

export async function POST(request: Request, { params }: { params: Promise<{ reportId: string }> }): Promise<Response> {
  const { reportId } = await params;
  return emailReport(request, reportId, { store: getStore(), email: readEmailEnv(), limiter });
}
