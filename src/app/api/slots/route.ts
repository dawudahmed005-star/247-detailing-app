import { NextResponse } from "next/server";
import { eq, inArray } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { slotsForDay } from "@/lib/availability";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const date = u.searchParams.get("date") || "";
  const serviceId = Number(u.searchParams.get("serviceId"));
  const detailerId = Number(u.searchParams.get("detailerId")) || null;
  const addonIds = (u.searchParams.get("addons") || "").split(",").map(Number).filter(Boolean);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !serviceId) return NextResponse.json({ slots: [] }, { status: 400 });
  const db = await getDb();
  const [svc] = await db.select().from(schema.services).where(eq(schema.services.id, serviceId));
  if (!svc) return NextResponse.json({ slots: [] }, { status: 404 });
  const ads = addonIds.length ? await db.select().from(schema.addons).where(inArray(schema.addons.id, addonIds)) : [];
  const duration = svc.durationMins + ads.reduce((s, a) => s + a.durationMins, 0);
  const exclude = u.searchParams.get("exclude");
  const [ex] = exclude ? await db.select({ id: schema.bookings.id }).from(schema.bookings).where(eq(schema.bookings.code, exclude)) : [];
  return NextResponse.json({ slots: await slotsForDay(date, duration, svc.nightOk, detailerId, ex?.id), duration });
}
