import "server-only";

export interface DatabaseEnv {
  url: string;
  secretKey: string;
}

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

function isSafeUrl(value: string): boolean {
  if (!URL.canParse(value)) return false;
  const { protocol, hostname } = new URL(value);
  return protocol === "https:" || (protocol === "http:" && LOCAL_HOSTS.has(hostname));
}

/** Returns null when neither setting is present, and throws when they are incomplete or unsafe. */
export function readDatabaseEnv(source: Record<string, string | undefined> = process.env): DatabaseEnv | null {
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: secretKey } = source;
  if (!url && !secretKey) return null;
  if (!url) throw new Error("SUPABASE_URL is missing");
  if (!secretKey) throw new Error("SUPABASE_SECRET_KEY is missing");
  if (!isSafeUrl(url)) throw new Error("SUPABASE_URL must be an HTTPS address");
  return { url, secretKey };
}
