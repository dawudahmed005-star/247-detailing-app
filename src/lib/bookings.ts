import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import { getDb, schema } from "./db";
import { depositFor, fitsStandardHours, gbp, isOutOfHours, quote, vehicleType } from "./pricing";
import { bookingCode } from "./codes";
import { freeDetailers } from "./availability";
import { coverage, normalisePostcode } from "./geo";
import { notify, notifyOwner } from "./notify";
import { bookingInvite } from "./calendar";
import { extraStatus } from "./packageExtras";
import { fmt } from "./time";
import { site } from "./site";

export type BookingInput = {
  /** Car type id (see VEHICLE_TYPES). */
  size: string; make: string; model: string; colour?: string; reg?: string;
  serviceId: number; addonIds: number[]; postcode: string; address: string; parkingNotes?: string;
  start: string; detailerId?: number | null; name: string; email: string; phone: string;
};

export class BookingError extends Error {}

export async function upsertCustomer(name: string, email: string, phone: string) {
  const db = await getDb();
  const [existing] = await db.select().from(schema.customers).where(sql`lower(${schema.customers.email}) = ${email.toLowerCase()}`).limit(1);
  if (existing) {
    await db.update(schema.customers).set({ name, phone }).where(eq(schema.customers.id, existing.id));
    return existing.id;
  }
  const [c] = await db.insert(schema.customers).values({ name, email, phone }).returning({ id: schema.customers.id });
  return c.id;
}

/** Reuses a customer's saved car when the make and model match, so their account doesn't fill up with copies. */
export async function upsertVehicle(customerId: number, v: { make: string; model: string; size: string; colour?: string; reg?: string }) {
  const db = await getDb();
  const make = v.make.trim(), model = v.model.trim();
  const [existing] = await db.select().from(schema.vehicles).where(and(eq(schema.vehicles.customerId, customerId), sql`lower(${schema.vehicles.make}) = ${make.toLowerCase()}`, sql`lower(${schema.vehicles.model}) = ${model.toLowerCase()}`)).limit(1);
  if (existing) {
    await db.update(schema.vehicles).set({ size: v.size, hidden: false, colour: v.colour?.trim() || existing.colour, reg: v.reg?.trim().toUpperCase() || existing.reg }).where(eq(schema.vehicles.id, existing.id));
    return { id: existing.id };
  }
  const [veh] = await db.insert(schema.vehicles).values({ customerId, make, model, size: v.size, colour: v.colour?.trim() || null, reg: v.reg?.trim().toUpperCase() || null }).returning({ id: schema.vehicles.id });
  return veh;
}

export async function createBooking(input: BookingInput) {
  const db = await getDb();
  const type = vehicleType(input.size);
  if (!type) throw new BookingError("Choose your car type.");
  if (!input.make?.trim() || !input.model?.trim()) throw new BookingError("Tell us the make and model.");
  if (!input.name?.trim() || !/^\S+@\S+\.\S+$/.test(input.email || "") || (input.phone || "").replace(/\D/g, "").length < 10) throw new BookingError("Check your name, email and phone number.");
  const pc = normalisePostcode(input.postcode || "");
  if (!pc) throw new BookingError("Enter a valid UK postcode.");
  const cov = await coverage(pc);
  if (cov.zone === "quote") throw new BookingError("That address is further than we book online. Send us a quote request and we’ll price the travel for you.");
  if (!input.address?.trim()) throw new BookingError("Add the address or where the car is parked.");

  const [svc] = await db.select().from(schema.services).where(and(eq(schema.services.id, input.serviceId), eq(schema.services.active, true)));
  if (!svc) throw new BookingError("Choose a package.");
  const ads = (input.addonIds?.length ? await db.select().from(schema.addons).where(and(inArray(schema.addons.id, input.addonIds), eq(schema.addons.active, true))) : [])
    .filter((a) => !extraStatus(svc.slug, a.name)); // never charge for an extra the package already includes
  const start = new Date(input.start);
  if (isNaN(start.getTime()) || start.getTime() < Date.now() + 60 * 60000) throw new BookingError("Pick a time at least two hours from now.");
  const duration = svc.durationMins + ads.reduce((s, a) => s + a.durationMins, 0);
  const end = new Date(start.getTime() + duration * 60000);
  if (!fitsStandardHours(start, duration))
    throw new BookingError(isOutOfHours(start)
      ? "Bookings between 7pm and 7am are arranged on WhatsApp, as out-of-hours prices vary. Please message us, or pick a daytime time."
      : `${svc.name} needs to finish by 7pm. Please pick an earlier start.`);

  const free = await freeDetailers(start, end);
  const detailer = input.detailerId ? free.find((d) => d.id === input.detailerId) : free[0];
  if (!detailer) throw new BookingError("Sorry, that slot has just been taken. Please pick another time.");

  const q = quote({ service: svc, typeId: type.id, addons: ads, start, durationMins: duration, miles: cov.miles, congestionZone: cov.congestion });
  const total = q.total;
  const customerId = await upsertCustomer(input.name.trim(), input.email.trim(), input.phone.trim());
  // The deposit is for first bookings only: customers we've already looked after pay everything on the day.
  const deposit = (await isReturningCustomer(customerId)) ? 0 : depositFor(svc, total);
  const veh = await upsertVehicle(customerId, { make: input.make, model: input.model, size: type.id, colour: input.colour, reg: input.reg });
  const code = bookingCode();
  const [b] = await db.insert(schema.bookings).values({
    code, customerId, vehicleId: veh.id, serviceId: svc.id, detailerId: detailer.id, startsAt: start, endsAt: end,
    address: input.address.trim(), postcode: pc, lat: cov.lat, lng: cov.lng, parkingNotes: input.parkingNotes?.trim() || null,
    addons: ads.map((a) => ({ id: a.id, name: a.name, price: a.price })), priceTotal: total, depositAmount: deposit,
    vehicleType: type.id, breakdown: q.lines,
  }).returning();
  return { booking: b, service: svc, detailer, outOfHours: isOutOfHours(start) };
}

/** Has this customer had a booking with us before (confirmed or done, not cancelled)? */
async function isReturningCustomer(customerId: number) {
  const db = await getDb();
  const rows = await db.select({ id: schema.bookings.id }).from(schema.bookings)
    .where(and(eq(schema.bookings.customerId, customerId), inArray(schema.bookings.status, ["confirmed", "on_the_way", "arrived", "in_progress", "completed"]))).limit(1);
  return rows.length > 0;
}

async function sendConfirmation(b: typeof schema.bookings.$inferSelect) {
  const db = await getDb();
  const [c] = await db.select().from(schema.customers).where(eq(schema.customers.id, b.customerId));
  const [s] = await db.select().from(schema.services).where(eq(schema.services.id, b.serviceId));
  const link = `${site.url}/track/${b.code}`;
  const lines = (b.breakdown?.length ? b.breakdown : [{ label: s.name, amount: b.priceTotal }]).map((l) => `  ${l.label}: ${gbp(l.amount)}`).join("\n");
  const pay = b.depositAmount <= 0
    ? `Total ${gbp(b.priceTotal)}, paid on the day once the job is done. As a returning customer there's no deposit to pay.`
    : b.depositPaid ? `Deposit paid: ${gbp(b.depositAmount)}. Balance on the day: ${gbp(b.priceTotal - b.depositAmount)}.`
    : `Total ${gbp(b.priceTotal)}. As this is your first booking with us, a ${gbp(b.depositAmount)} deposit secures your slot: we'll message you shortly with how to pay it. The balance of ${gbp(b.priceTotal - b.depositAmount)} is paid on the day. Next time, there's no deposit.`;
  await notify({
    bookingId: b.id, email: c.email, phone: c.phone,
    subject: `Booked: ${s.name}, ${fmt.long(b.startsAt)}`,
    body: `Hi ${c.name.split(" ")[0]}, you're booked in with 247 Detailing for a ${s.name} on ${fmt.long(b.startsAt)} at ${b.postcode}.\n\n${lines}\n\n${pay}\n\nYour detailer will message you with how far away they are. Follow your booking: ${link}\n\nSee, move or cancel your bookings any time: ${site.url}/account`,
  });
  const inv = await bookingInvite(b);
  await notifyOwner({ bookingId: b.id, subject: `New booking: ${s.name}, ${fmt.long(b.startsAt)} (${b.postcode})`, body: `${inv.details}\n\n${lines}\n\nThe calendar invite is attached: open it to add the job to your calendar.`, replyTo: c.email, attachments: [inv.attachment] });
}

/** Payment taken (Stripe): mark the deposit paid and confirm. */
export async function confirmBooking(code: string) {
  const db = await getDb();
  const [b] = await db.select().from(schema.bookings).where(eq(schema.bookings.code, code));
  if (!b || b.depositPaid) return b;
  const [u] = await db.update(schema.bookings).set({ depositPaid: true, status: "confirmed" }).where(eq(schema.bookings.id, b.id)).returning();
  await sendConfirmation(u);
  return u;
}

/** No card payments yet: confirm straight away; the deposit is collected by message, the balance on the day. */
export async function confirmPayOnDay(code: string) {
  const db = await getDb();
  const [b] = await db.select().from(schema.bookings).where(eq(schema.bookings.code, code));
  if (!b || b.status !== "pending_payment") return b;
  const [u] = await db.update(schema.bookings).set({ status: "confirmed" }).where(eq(schema.bookings.id, b.id)).returning();
  await sendConfirmation(u);
  return u;
}
