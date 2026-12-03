import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { etaMinutes, haversineKm } from "@/lib/geo";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const db = await getDb();
  const [b] = await db.select().from(schema.bookings).where(eq(schema.bookings.code, code));
  if (!b) return NextResponse.json({ error: "Not found" }, { status: 404 });
  let location: { lat: number; lng: number; at: string } | null = null;
  let eta: number | null = null;
  if (b.status === "on_the_way") {
    const [p] = await db.select().from(schema.locationPings).where(eq(schema.locationPings.bookingId, b.id)).orderBy(desc(schema.locationPings.createdAt)).limit(1);
    if (p) {
      location = { lat: p.lat, lng: p.lng, at: p.createdAt.toISOString() };
      if (b.lat != null && b.lng != null) eta = etaMinutes(haversineKm(p, { lat: b.lat, lng: b.lng }));
    }
  }
  return NextResponse.json({ status: b.status, location, eta, destination: b.lat != null ? { lat: b.lat, lng: b.lng } : null, onWayAt: b.onWayAt, arrivedAt: b.arrivedAt, startedAt: b.startedAt, completedAt: b.completedAt });
}
