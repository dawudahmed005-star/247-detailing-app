import "server-only";
import { and, asc, desc, eq, gte, lt, type SQL } from "drizzle-orm";
import { getDb, schema } from "./db";

export async function jobRows(where?: SQL, order: "asc" | "desc" = "asc", limit = 300) {
  const db = await getDb();
  const b = schema.bookings;
  return db
    .select({
      id: b.id, code: b.code, status: b.status, startsAt: b.startsAt, endsAt: b.endsAt, postcode: b.postcode, address: b.address,
      priceTotal: b.priceTotal, depositAmount: b.depositAmount, depositPaid: b.depositPaid, balancePaid: b.balancePaid, addons: b.addons,
      detailerId: b.detailerId, customerId: b.customerId,
      customer: schema.customers.name, phone: schema.customers.phone, service: schema.services.name,
      make: schema.vehicles.make, model: schema.vehicles.model, detailer: schema.detailers.name,
    })
    .from(b)
    .innerJoin(schema.customers, eq(schema.customers.id, b.customerId))
    .innerJoin(schema.services, eq(schema.services.id, b.serviceId))
    .innerJoin(schema.vehicles, eq(schema.vehicles.id, b.vehicleId))
    .leftJoin(schema.detailers, eq(schema.detailers.id, b.detailerId))
    .where(where)
    .orderBy(order === "asc" ? asc(b.startsAt) : desc(b.startsAt))
    .limit(limit);
}
export type JobRow = Awaited<ReturnType<typeof jobRows>>[number];

export function between(from: Date, to: Date) {
  return and(gte(schema.bookings.startsAt, from), lt(schema.bookings.startsAt, to));
}
