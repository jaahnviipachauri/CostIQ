import { readReport } from "@/lib/server/report-handlers";
import { getStore } from "@/lib/server/store";

/** Read-only. There is no PUT, PATCH or DELETE, so Next.js answers those with 405. */
export async function GET(_request: Request, { params }: { params: Promise<{ reportId: string }> }): Promise<Response> {
  const { reportId } = await params;
  return readReport(reportId, getStore());
}
