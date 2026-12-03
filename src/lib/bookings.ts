import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import { getDb, schema } from "./db";
import { depositFor, priceFor, SIZES, gbp } from "./pricing";
import { bookingCode } from "./codes";
import { freeDetailers } from "./availability";
import { isCovered, lookupPostcode, normalisePostcode } from "./geo";
import { notify } from "./notify";
import { fmt } from "./time";
import { site } from "./site";

export type BookingInput = {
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
  const size = SIZES.find((s) => s.id === input.size)?.id;
  if (!size) throw new BookingError("Choose your car size.");
  if (!input.make?.trim() || !input.model?.trim()) throw new BookingError("Tell us the make and model.");
  if (!input.name?.trim() || !/^\S+@\S+\.\S+$/.test(input.email || "") || (input.phone || "").replace(/\D/g, "").length < 10) throw new BookingError("Check your name, email and phone number.");
  const pc = normalisePostcode(input.postcode || "");
  if (!pc) throw new BookingError("Enter a valid UK postcode.");
  if (!isCovered(pc)) throw new BookingError("That postcode is outside our usual area. Send us a quote request and we’ll see what we can do.");
  if (!input.address?.trim()) throw new BookingError("Add the address or where the car is parked.");

  const [svc] = await db.select().from(schema.services).where(and(eq(schema.services.id, input.serviceId), eq(schema.services.active, true)));
  if (!svc) throw new BookingError("Choose a package.");
  const ads = input.addonIds?.length ? await db.select().from(schema.addons).where(and(inArray(schema.addons.id, input.addonIds), eq(schema.addons.active, true))) : [];
  const start = new Date(input.start);
  if (isNaN(start.getTime()) || start.getTime() < Date.now() + 60 * 60000) throw new BookingError("Pick a time at least two hours from now.");
  const duration = svc.durationMins + ads.reduce((s, a) => s + a.durationMins, 0);
  const end = new Date(start.getTime() + duration * 60000);

  const free = await freeDetailers(start, end);
  const detailer = input.detailerId ? free.find((d) => d.id === input.detailerId) : free[0];
  if (!detailer) throw new BookingError("Sorry, that slot has just been taken. Please pick another time.");

  const total = priceFor(svc, size) + ads.reduce((s, a) => s + a.price, 0);
  const deposit = depositFor(svc, total);
  const geo = await lookupPostcode(pc);
  const customerId = await upsertCustomer(input.name.trim(), input.email.trim(), input.phone.trim());
  const veh = await upsertVehicle(customerId, { make: input.make, model: input.model, size, colour: input.colour, reg: input.reg });
  const code = bookingCode();
  const [b] = await db.insert(schema.bookings).values({
    code, customerId, vehicleId: veh.id, serviceId: svc.id, detailerId: detailer.id, startsAt: start, endsAt: end,
    address: input.address.trim(), postcode: pc, lat: geo?.lat ?? null, lng: geo?.lng ?? null, parkingNotes: input.parkingNotes?.trim() || null,
    addons: ads.map((a) => ({ id: a.id, name: a.name, price: a.price })), priceTotal: total, depositAmount: deposit,
  }).returning();
  return { booking: b, service: svc, detailer };
}

export async function confirmBooking(code: string) {
  const db = await getDb();
  const [b] = await db.select().from(schema.bookings).where(eq(schema.bookings.code, code));
  if (!b || b.depositPaid) return b;
  await db.update(schema.bookings).set({ depositPaid: true, status: "confirmed" }).where(eq(schema.bookings.id, b.id));
  const [c] = await db.select().from(schema.customers).where(eq(schema.customers.id, b.customerId));
  const [s] = await db.select().from(schema.services).where(eq(schema.services.id, b.serviceId));
  const link = `${site.url}/track/${b.code}`;
  await notify({
    bookingId: b.id, email: c.email, phone: c.phone,
    subject: `Booked: ${s.name}, ${fmt.long(b.startsAt)}`,
    body: `Hi ${c.name.split(" ")[0]}, you're booked in with 247 Detailing for a ${s.name} on ${fmt.long(b.startsAt)} at ${b.postcode}. Deposit paid: ${gbp(b.depositAmount)}. Balance on the day: ${gbp(b.priceTotal - b.depositAmount)}. Track your detailer: ${link}\n\nSee, move or cancel your bookings any time: ${site.url}/account`,
  });
  return { ...b, depositPaid: true, status: "confirmed" };
}
