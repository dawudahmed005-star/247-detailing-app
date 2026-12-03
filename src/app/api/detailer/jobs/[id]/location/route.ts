import { NextResponse } from "next/server";
import { detailerJob } from "@/lib/detailerApi";
import { getDb, schema } from "@/lib/db";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const b = await detailerJob(Number((await params).id));
  if (!b) return NextResponse.json({ error: "Not your job" }, { status: 403 });
  if (b.status !== "on_the_way") return NextResponse.json({ ok: false, stop: true });
  const { lat, lng } = await req.json();
  if (typeof lat !== "number" || typeof lng !== "number" || Math.abs(lat) > 90 || Math.abs(lng) > 180) return NextResponse.json({ error: "Bad location" }, { status: 400 });
  const db = await getDb();
  await db.insert(schema.locationPings).values({ bookingId: b.id, lat, lng });
  return NextResponse.json({ ok: true });
}
