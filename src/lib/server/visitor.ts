import "server-only";
import { createHash } from "node:crypto";

/** A one-way hash of the caller's IP address, used only as a rate-limit key. The address itself is never stored. */
export function visitorHash(request: Request): string {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  return createHash("sha256").update(ip).digest("hex");
}

/** Reads a JSON body with a size cap. Returns undefined for a body that is too big or not JSON. */
export async function readJson(request: Request, maxBytes: number): Promise<{ ok: true; body: unknown } | { ok: false; reason: "too-large" | "invalid" }> {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > maxBytes) return { ok: false, reason: "too-large" };
  const raw = await request.text();
  if (raw.length > maxBytes) return { ok: false, reason: "too-large" };
  try {
    return { ok: true, body: JSON.parse(raw) };
  } catch {
    return { ok: false, reason: "invalid" };
  }
}

/** The public origin for links in replies and emails: APP_URL when set, else the request's own origin. */
export function publicOrigin(request: Request, env: Record<string, string | undefined> = process.env): string {
  const configured = env.APP_URL?.trim();
  if (configured && URL.canParse(configured)) return new URL(configured).origin;
  return new URL(request.url).origin;
}
