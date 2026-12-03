import "server-only";
import { asc, eq } from "drizzle-orm";
import { getDb, schema } from "./db";

export async function getCatalog() {
  const db = await getDb();
  const [services, addons, detailers] = await Promise.all([
    db.select().from(schema.services).where(eq(schema.services.active, true)).orderBy(asc(schema.services.sort)),
    db.select().from(schema.addons).where(eq(schema.addons.active, true)).orderBy(asc(schema.addons.sort)),
    db.select({ id: schema.detailers.id, name: schema.detailers.name, bio: schema.detailers.bio, photoUrl: schema.detailers.photoUrl, areas: schema.detailers.areas }).from(schema.detailers).where(eq(schema.detailers.active, true)),
  ]);
  return { services, addons, detailers };
}
export type Catalog = Awaited<ReturnType<typeof getCatalog>>;
