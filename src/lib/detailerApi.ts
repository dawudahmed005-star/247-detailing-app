import "server-only";
import { cookies } from "next/headers";
import { and, eq } from "drizzle-orm";
import { DETAILER_COOKIE, verify } from "./auth";
import { getDb, schema } from "./db";

/** Returns the booking if it belongs to the signed-in detailer. */
export async function detailerJob(id: number) {
  const v = await verify((await cookies()).get(DETAILER_COOKIE)?.value);
  if (!v?.startsWith("d:")) return null;
  const db = await getDb();
  const [b] = await db.select().from(schema.bookings).where(and(eq(schema.bookings.id, id), eq(schema.bookings.detailerId, Number(v.slice(2)))));
  return b ?? null;
}
