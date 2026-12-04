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
  // Hide the starter placeholder bios from customers until they are edited in the back office.
  return { services, addons, detailers: detailers.map((d) => (d.bio && /^Edit (this profile|or switch off)/.test(d.bio) ? { ...d, bio: null } : d)) };
}
export type Catalog = Awaited<ReturnType<typeof getCatalog>>;
