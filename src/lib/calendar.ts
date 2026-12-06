import "server-only";
import { and, desc, eq, gte, inArray } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { getDb, schema } from "./db";
import { gbp, vehicleType } from "./pricing";
import { site } from "./site";
import type { Attachment } from "./notify";

type Booking = typeof schema.bookings.$inferSelect;
type Svc = typeof schema.services.$inferSelect;
type Cust = typeof schema.customers.$inferSelect;
type Veh = typeof schema.vehicles.$inferSelect | undefined;

const LIVE = ["confirmed", "on_the_way", "arrived", "in_progress", "completed"];
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
/** Lines over 75 bytes are folded, as the calendar format requires (continuation lines start with a space). */
function fold(line: string) {
  const enc = new TextEncoder();
  const out: string[] = [];
  let cur = "", size = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    if (size + n > (out.length ? 74 : 75)) { out.push(cur); cur = ""; size = 0; }
    cur += ch; size += n;
  }
  out.push(cur);
  return out.join("\r\n ");
}

function describe(b: Booking, s: Svc, c: Cust, v: Veh) {
  const car = [v?.colour, v?.make, v?.model].filter(Boolean).join(" ");
  const extras = (b.addons ?? []).map((a) => a.name).join(", ");
  const pay = b.depositAmount > 0 ? `${gbp(b.priceTotal)} (deposit ${gbp(b.depositAmount)} ${b.depositPaid ? "paid" : "due"}, balance ${gbp(b.priceTotal - b.depositAmount)} on the day)` : `${gbp(b.priceTotal)}, all on the day`;
  return [
    `${c.name} · ${c.phone} · ${c.email}`,
    `Car: ${car || "not given"} (${vehicleType(b.vehicleType ?? "")?.label ?? "size not set"})${v?.reg ? ` · ${v.reg}` : ""}`,
    `Package: ${s.name}${extras ? ` + ${extras}` : ""}`,
    `Price: ${pay}`,
    `Address: ${b.address}, ${b.postcode}`,
    b.parkingNotes ? `Parking: ${b.parkingNotes}` : "",
    `Booking ${b.code}: ${site.url}/admin/jobs/${b.id}`,
  ].filter(Boolean).join("\n");
}

function event(b: Booking, s: Svc, c: Cust, v: Veh, cancelled = false) {
  return [
    "BEGIN:VEVENT",
    `UID:${b.code}@247detailing.co.uk`,
    `SEQUENCE:${Math.floor(Date.now() / 1000)}`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(b.startsAt)}`,
    `DTEND:${stamp(b.endsAt)}`,
    `SUMMARY:${esc(`${cancelled ? "CANCELLED: " : ""}${s.name} · ${c.name.split(" ")[0]} · ${b.postcode}`)}`,
    `LOCATION:${esc(`${b.address}, ${b.postcode}`)}`,
    `DESCRIPTION:${esc(describe(b, s, c, v))}`,
    `STATUS:${cancelled ? "CANCELLED" : "CONFIRMED"}`,
    "END:VEVENT",
  ].map(fold).join("\r\n");
}

const wrap = (body: string, method?: string) =>
  ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//247 Detailing//Bookings//EN", "CALSCALE:GREGORIAN", method ? `METHOD:${method}` : "", "X-WR-CALNAME:247 Detailing bookings", "X-WR-TIMEZONE:Europe/London", body, "END:VCALENDAR"]
    .filter(Boolean).join("\r\n") + "\r\n";

async function parts(b: Booking) {
  const db = await getDb();
  const [s] = await db.select().from(schema.services).where(eq(schema.services.id, b.serviceId));
  const [c] = await db.select().from(schema.customers).where(eq(schema.customers.id, b.customerId));
  const [v] = b.vehicleId ? await db.select().from(schema.vehicles).where(eq(schema.vehicles.id, b.vehicleId)) : [undefined];
  return { s, c, v };
}

/** A calendar file for one booking, attached to the owner's email so it goes straight into Google Calendar. */
export async function bookingInvite(b: Booking, cancelled = false): Promise<{ attachment: Attachment; details: string }> {
  const { s, c, v } = await parts(b);
  return {
    attachment: { filename: `${b.code}.ics`, contentType: `text/calendar; charset=utf-8; method=${cancelled ? "CANCEL" : "PUBLISH"}`, content: wrap(event(b, s, c, v, cancelled), cancelled ? "CANCEL" : "PUBLISH") },
    details: describe(b, s, c, v),
  };
}

/** Every booking from the last 30 days on, for the calendar subscription link. */
export async function bookingFeed() {
  const db = await getDb();
  const since = new Date(Date.now() - 30 * 864e5);
  const rows = await db.select().from(schema.bookings).where(and(gte(schema.bookings.startsAt, since), inArray(schema.bookings.status, LIVE))).orderBy(desc(schema.bookings.startsAt)).limit(1000);
  const out: string[] = [];
  for (const b of rows) { const { s, c, v } = await parts(b); out.push(event(b, s, c, v)); }
  return wrap(out.join("\r\n"));
}

/** The secret part of the calendar link: CALENDAR_TOKEN if set, otherwise made once and kept. */
export async function calendarToken() {
  if (process.env.CALENDAR_TOKEN) return process.env.CALENDAR_TOKEN;
  const db = await getDb();
  const read = async () => {
    const rows = await db.execute(sql`select value from settings where key = 'calendar_token'`);
    const list = (Array.isArray(rows) ? rows : (rows as unknown as { rows: { value: string }[] }).rows) as { value: string }[];
    return list[0]?.value ?? null;
  };
  const have = await read();
  if (have) return have;
  const t = [...crypto.getRandomValues(new Uint8Array(18))].map((x) => x.toString(16).padStart(2, "0")).join("");
  await db.execute(sql`insert into settings (key, value) values ('calendar_token', ${t}) on conflict (key) do nothing`);
  return (await read()) ?? t;
}
