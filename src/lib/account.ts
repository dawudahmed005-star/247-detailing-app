import "server-only";
import { and, asc, desc, eq } from "drizzle-orm";
import { getDb, schema } from "./db";
import { freeDetailers } from "./availability";
import { notify, notifyOwner } from "./notify";
import { bookingInvite } from "./calendar";
import { gbp, isOutOfHours } from "./pricing";
import { fmt } from "./time";
import { site } from "./site";
import { stripe, stripeEnabled } from "./stripe";

/** Customers can move or cancel for free up to this many hours before the slot. */
export const FREE_CHANGE_HOURS = 24;
const LIVE = ["on_the_way", "arrived", "in_progress"];

export async function getAccount(customerId: number) {
  const db = await getDb();
  const [customer] = await db.select().from(schema.customers).where(eq(schema.customers.id, customerId));
  if (!customer) return null;
  const [cars, rows, members] = await Promise.all([
    db.select().from(schema.vehicles).where(and(eq(schema.vehicles.customerId, customerId), eq(schema.vehicles.hidden, false))).orderBy(asc(schema.vehicles.id)),
    db.select({ b: schema.bookings, service: schema.services.name, detailer: schema.detailers.name, make: schema.vehicles.make, model: schema.vehicles.model })
      .from(schema.bookings)
      .innerJoin(schema.services, eq(schema.services.id, schema.bookings.serviceId))
      .innerJoin(schema.vehicles, eq(schema.vehicles.id, schema.bookings.vehicleId))
      .leftJoin(schema.detailers, eq(schema.detailers.id, schema.bookings.detailerId))
      .where(eq(schema.bookings.customerId, customerId))
      .orderBy(desc(schema.bookings.startsAt)),
    db.select().from(schema.memberships).where(eq(schema.memberships.customerId, customerId)).orderBy(desc(schema.memberships.startedAt)),
  ]);
  const bookings = rows
    .filter((r) => r.b.status !== "pending_payment" || r.b.createdAt.getTime() > Date.now() - 30 * 60000)
    .map((r) => ({ ...r.b, service: r.service, detailer: r.detailer, car: `${r.make} ${r.model}` }));
  const now = Date.now();
  const upcoming = bookings.filter((b) => LIVE.includes(b.status) || (["confirmed", "pending_payment"].includes(b.status) && b.endsAt.getTime() > now - 6 * 3600e3)).reverse();
  const past = bookings.filter((b) => !upcoming.includes(b));
  const membership = members.find((m) => m.status !== "cancelled" && m.status !== "pending") ?? null;
  return { customer, cars, upcoming, past, membership };
}
export type Account = NonNullable<Awaited<ReturnType<typeof getAccount>>>;
export type AccountBooking = Account["upcoming"][number];

/** Can the customer still change this booking themselves? */
export function changeRule(b: { status: string; startsAt: Date }) {
  const hoursLeft = (b.startsAt.getTime() - Date.now()) / 3600e3;
  const changeable = b.status === "confirmed" && hoursLeft > 2;
  const free = hoursLeft >= FREE_CHANGE_HOURS;
  return { changeable, canMove: changeable && free, free, hoursLeft };
}

export async function ownBooking(customerId: number, code: string) {
  const db = await getDb();
  const [row] = await db.select({ b: schema.bookings, service: schema.services, detailer: schema.detailers, vehicle: schema.vehicles })
    .from(schema.bookings)
    .innerJoin(schema.services, eq(schema.services.id, schema.bookings.serviceId))
    .innerJoin(schema.vehicles, eq(schema.vehicles.id, schema.bookings.vehicleId))
    .leftJoin(schema.detailers, eq(schema.detailers.id, schema.bookings.detailerId))
    .where(and(eq(schema.bookings.code, code), eq(schema.bookings.customerId, customerId)));
  return row ?? null;
}

async function refundDeposit(b: typeof schema.bookings.$inferSelect): Promise<"refunded" | "manual" | "none"> {
  if (!b.depositPaid || b.depositAmount <= 0) return "none";
  if (!stripeEnabled() || !b.stripeSessionId) return "manual";
  try {
    const s = await stripe().checkout.sessions.retrieve(b.stripeSessionId);
    if (!s.payment_intent) return "manual";
    await stripe().refunds.create({ payment_intent: String(s.payment_intent) });
    return "refunded";
  } catch (e) {
    console.error("Refund failed", e);
    return "manual";
  }
}

export async function cancelByCustomer(customerId: number, code: string) {
  const row = await ownBooking(customerId, code);
  if (!row) return { ok: false as const, error: "Booking not found." };
  const { b, service } = row;
  const rule = changeRule(b);
  if (!rule.changeable) return { ok: false as const, error: "This booking can’t be cancelled online any more. Please call or message us." };
  const refund = rule.free ? await refundDeposit(b) : "none";
  const db = await getDb();
  const note = `Cancelled by the customer online ${fmt.long(new Date())}. ${rule.free ? (refund === "refunded" ? "Deposit refunded through Stripe." : refund === "manual" ? "Deposit to refund by hand." : "") : "Inside 24 hours: deposit kept."}`;
  await db.update(schema.bookings).set({ status: "cancelled", internalNotes: [b.internalNotes, note].filter(Boolean).join("\n") }).where(eq(schema.bookings.id, b.id));
  const [c] = await db.select().from(schema.customers).where(eq(schema.customers.id, customerId));
  await notify({
    bookingId: b.id, email: c.email,
    subject: `Cancelled: ${service.name}, ${fmt.long(b.startsAt)}`,
    body: `Hi ${c.name.split(" ")[0]}, your ${service.name} on ${fmt.long(b.startsAt)} (${b.code}) is cancelled. ${rule.free ? `Your ${gbp(b.depositAmount)} deposit ${refund === "refunded" ? "has been refunded and should reach you in 5 to 10 days" : "will be refunded"}.` : `As it was inside 24 hours, the ${gbp(b.depositAmount)} deposit covers the slot we held.`} Book again any time: ${site.url}/book`,
  });
  const inv = await bookingInvite({ ...b, status: "cancelled" }, true);
  await notifyOwner({ bookingId: b.id, subject: `Cancelled by customer: ${service.name}, ${fmt.long(b.startsAt)}`, body: `${inv.details}\n\n${note}\n\nOpen the attached file to remove it from your calendar.`, replyTo: c.email, attachments: [inv.attachment] });
  return { ok: true as const, refund };
}

export async function moveByCustomer(customerId: number, code: string, startIso: string, wantDetailer: number | null) {
  const row = await ownBooking(customerId, code);
  if (!row) return { ok: false as const, error: "Booking not found." };
  const { b, service } = row;
  if (!changeRule(b).canMove) return { ok: false as const, error: "Bookings can only be moved online more than 24 hours before. Please call or message us." };
  const start = new Date(startIso);
  if (isNaN(start.getTime()) || start.getTime() < Date.now() + 2 * 3600e3) return { ok: false as const, error: "Pick a time at least two hours from now." };
  if (isOutOfHours(start) || isOutOfHours(b.startsAt)) return { ok: false as const, error: "Out-of-hours times (7pm to 7am) are arranged on WhatsApp, as the price varies. Please message us to do this." };
  const end = new Date(start.getTime() + (b.endsAt.getTime() - b.startsAt.getTime()));
  const free = await freeDetailers(start, end, b.id);
  const det = wantDetailer ? free.find((d) => d.id === wantDetailer) : free.find((d) => d.id === b.detailerId) ?? free[0];
  if (!det) return { ok: false as const, error: "Sorry, that slot has just been taken. Pick another time." };
  const db = await getDb();
  await db.update(schema.bookings).set({ startsAt: start, endsAt: end, detailerId: det.id, internalNotes: [b.internalNotes, `Moved by the customer from ${fmt.long(b.startsAt)}.`].filter(Boolean).join("\n") }).where(eq(schema.bookings.id, b.id));
  const [c] = await db.select().from(schema.customers).where(eq(schema.customers.id, customerId));
  await notify({
    bookingId: b.id, email: c.email, phone: c.phone,
    subject: `Moved: ${service.name}, now ${fmt.long(start)}`,
    body: `Hi ${c.name.split(" ")[0]}, your ${service.name} (${b.code}) is now on ${fmt.long(start)} with ${det.name}. Your booking: ${site.url}/track/${b.code}`,
  });
  const inv = await bookingInvite({ ...b, startsAt: start, endsAt: end, detailerId: det.id });
  await notifyOwner({ bookingId: b.id, subject: `Moved by customer: ${service.name}, now ${fmt.long(start)}`, body: `Was ${fmt.long(b.startsAt)}, now ${fmt.long(start)}.\n\n${inv.details}\n\nOpen the attached file to update your calendar.`, replyTo: c.email, attachments: [inv.attachment] });
  return { ok: true as const };
}
