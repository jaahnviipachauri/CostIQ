import { connection } from "next/server";
import { getDatabase } from "@/lib/server/db";

/** Reports whether the app is up and the database is configured. It does not test the connection. */
export async function GET(): Promise<Response> {
  await connection();
  return Response.json({ status: "ok", database: getDatabase() ? "configured" : "not-configured" });
}
