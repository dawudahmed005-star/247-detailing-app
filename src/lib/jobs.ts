import "server-only";
import { eq } from "drizzle-orm";
import { getDb, schema } from "./db";
import { notify } from "./notify";
import { site } from "./site";
import { gbp } from "./pricing";

export const STATUSES = ["pending_payment", "confirmed", "on_the_way", "arrived", "in_progress", "completed", "cancelled", "no_show"] as const;
export const STATUS_LABEL: Record<string, string> = {
  pending_payment: "Awaiting deposit", confirmed: "Booked", on_the_way: "On the way", arrived: "Arrived",
  in_progress: "In progress", completed: "Completed", cancelled: "Cancelled", no_show: "No show",
};

/** Moves a job to a new status, stamps the time and messages the customer where it matters. */
export async function setJobStatus(bookingId: number, status: string, extra: { completionNotes?: string; balancePaid?: boolean } = {}) {
  if (!STATUSES.includes(status as (typeof STATUSES)[number])) throw new Error("Bad status");
  const db = await getDb();
  const [b] = await db.select().from(schema.bookings).where(eq(schema.bookings.id, bookingId));
  if (!b) throw new Error("Not found");
  const now = new Date();
  const stamp: Partial<typeof schema.bookings.$inferInsert> = { status };
  if (status === "on_the_way") stamp.onWayAt = now;
  if (status === "arrived") stamp.arrivedAt = now;
  if (status === "in_progress") stamp.startedAt = now;
  if (status === "completed") stamp.completedAt = now;
  if (extra.completionNotes !== undefined) stamp.completionNotes = extra.completionNotes;
  if (extra.balancePaid !== undefined) stamp.balancePaid = extra.balancePaid;
  await db.update(schema.bookings).set(stamp).where(eq(schema.bookings.id, bookingId));
  if (b.status === status) return;

  const [c] = await db.select().from(schema.customers).where(eq(schema.customers.id, b.customerId));
  const [d] = b.detailerId ? await db.select().from(schema.detailers).where(eq(schema.detailers.id, b.detailerId)) : [];
  const first = c.name.split(" ")[0];
  const who = d?.name ?? "Your detailer";
  const link = `${site.url}/track/${b.code}`;
  const text: Record<string, string> = {
    on_the_way: `Hi ${first}, ${who} from 247 Detailing is on the way. Follow them live: ${link}`,
    arrived: `Hi ${first}, ${who} has arrived and is getting set up.`,
    completed: `All done, ${first}. Thanks for choosing 247 Detailing.${b.balancePaid || extra.balancePaid ? "" : ` Balance due: ${gbp(b.priceTotal - b.depositAmount)}.`}${process.env.NEXT_PUBLIC_REVIEW_URL ? ` If you're happy, a Google review helps us a lot: ${process.env.NEXT_PUBLIC_REVIEW_URL}` : ""}`,
    cancelled: `Hi ${first}, your 247 Detailing booking ${b.code} has been cancelled. Message us if this isn't right.`,
  };
  if (text[status]) await notify({ bookingId: b.id, phone: c.phone, email: status === "completed" || status === "cancelled" ? c.email : null, subject: "247 Detailing update", body: text[status] });
}
