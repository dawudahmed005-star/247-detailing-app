import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { site } from "@/lib/site";

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export async function GET(_: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const db = await getDb();
  const [b] = await db.select().from(schema.bookings).where(eq(schema.bookings.code, code));
  if (!b) return new Response("Not found", { status: 404 });
  const [s] = await db.select().from(schema.services).where(eq(schema.services.id, b.serviceId));
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//247 Detailing//EN", "BEGIN:VEVENT", `UID:${b.code}@247detailing`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(b.startsAt)}`, `DTEND:${stamp(b.endsAt)}`, `SUMMARY:247 Detailing: ${s.name}`, `LOCATION:${b.address.replace(/,/g, "\\,")}\\, ${b.postcode}`, `DESCRIPTION:Track your detailer: ${site.url}/track/${b.code}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  return new Response(ics, { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="247-detailing-${b.code}.ics"` } });
}
