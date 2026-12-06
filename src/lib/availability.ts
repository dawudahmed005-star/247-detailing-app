import "server-only";
import { and, eq, gt, lt, ne, or, sql } from "drizzle-orm";
import { getDb, schema } from "./db";
import { londonTime } from "./time";
import { fitsStandardHours, inChargingHours, isOutOfHours } from "./pricing";

export const TRAVEL_BUFFER_MIN = 30;
export const MIN_LEAD_HOURS = 2;
export const HOLD_MINUTES = 30;
/** How many jobs can run at the same time. One detailer, so one: a booked time is taken for everyone. */
export const JOBS_AT_ONCE = Math.max(1, Number(process.env.JOBS_AT_ONCE) || 1);

/** Bookings that block a detailer's time: anything live, or an unpaid booking less than 30 minutes old. */
function blocking() {
  return or(
    and(ne(schema.bookings.status, "cancelled"), ne(schema.bookings.status, "pending_payment"), ne(schema.bookings.status, "no_show")),
    and(eq(schema.bookings.status, "pending_payment"), gt(schema.bookings.createdAt, sql`now() - interval '${sql.raw(String(HOLD_MINUTES))} minutes'`)),
  );
}

export async function freeDetailers(start: Date, end: Date, excludeBookingId?: number) {
  const db = await getDb();
  const ds = await db.select().from(schema.detailers).where(eq(schema.detailers.active, true));
  const from = new Date(start.getTime() - TRAVEL_BUFFER_MIN * 60000);
  const to = new Date(end.getTime() + TRAVEL_BUFFER_MIN * 60000);
  const clashes = await db
    .select({ detailerId: schema.bookings.detailerId, id: schema.bookings.id })
    .from(schema.bookings)
    .where(and(blocking(), lt(schema.bookings.startsAt, to), gt(schema.bookings.endsAt, from)));
  const live = clashes.filter((c) => c.id !== excludeBookingId);
  if (live.length >= JOBS_AT_ONCE) return [];
  const busy = new Set(live.map((c) => c.detailerId));
  return ds.filter((d) => !busy.has(d.id));
}

/** outOfHours: starts 7pm–7am (not offered online). offPeak: finishes outside Congestion Charge hours. */
export type Slot = { start: string; label: string; offPeak: boolean; outOfHours: boolean; detailerIds: number[] };

export async function slotsForDay(dateStr: string, durationMins: number, _nightOk: boolean, detailerId?: number | null, excludeBookingId?: number): Promise<Slot[]> {
  const db = await getDb();
  const ds = await db.select().from(schema.detailers).where(eq(schema.detailers.active, true));
  const dayStart = londonTime(dateStr, 0);
  const dayEnd = new Date(dayStart.getTime() + 48 * 3600e3);
  const rows = await db
    .select({ id: schema.bookings.id, detailerId: schema.bookings.detailerId, startsAt: schema.bookings.startsAt, endsAt: schema.bookings.endsAt })
    .from(schema.bookings)
    .where(and(blocking(), lt(schema.bookings.startsAt, dayEnd), gt(schema.bookings.endsAt, new Date(dayStart.getTime() - 48 * 3600e3))));
  const earliest = Date.now() + MIN_LEAD_HOURS * 3600e3;
  const slots: Slot[] = [];
  for (let h = 0; h < 24; h++) {
    const start = londonTime(dateStr, h);
    if (start.getTime() < earliest) continue;
    const end = new Date(start.getTime() + durationMins * 60000);
    const ooh = isOutOfHours(start);
    // Online booking is for 7am to 7pm only: out-of-hours call-outs are arranged on WhatsApp.
    if (!fitsStandardHours(start, durationMins)) continue;
    const from = start.getTime() - TRAVEL_BUFFER_MIN * 60000, to = end.getTime() + TRAVEL_BUFFER_MIN * 60000;
    const overlapping = rows.filter((r) => r.id !== excludeBookingId && r.startsAt.getTime() < to && r.endsAt.getTime() > from);
    if (overlapping.length >= JOBS_AT_ONCE) continue;
    const free = ds.filter((d) => (!detailerId || d.id === detailerId) && !overlapping.some((r) => r.detailerId === d.id));
    if (free.length) {
      slots.push({ start: start.toISOString(), label: new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit" }).format(start), offPeak: !inChargingHours(start, end), outOfHours: ooh, detailerIds: free.map((d) => d.id) });
    }
  }
  return slots;
}
