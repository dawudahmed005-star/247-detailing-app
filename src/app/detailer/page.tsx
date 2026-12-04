import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { and, asc, eq, gte, inArray, lt } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { currentDetailerId } from "@/lib/session";
import { DETAILER_COOKIE } from "@/lib/auth";
import { fmt, londonDateStr, londonTime, addDays } from "@/lib/time";
import { gbp } from "@/lib/pricing";
import { JobCard, type DJob } from "@/components/detailer/JobCard";
import { Logo } from "@/components/Logo";

export const dynamic = "force-dynamic";

async function logout() {
  "use server";
  (await cookies()).delete(DETAILER_COOKIE);
  redirect("/detailer/login");
}

export default async function DetailerHome() {
  const id = await currentDetailerId();
  if (!id) redirect("/detailer/login");
  const db = await getDb();
  const [me] = await db.select().from(schema.detailers).where(eq(schema.detailers.id, id));
  const today = londonDateStr();
  const rows = await db.select().from(schema.bookings)
    .where(and(eq(schema.bookings.detailerId, id), gte(schema.bookings.startsAt, londonTime(addDays(today, -1), 0)), lt(schema.bookings.startsAt, londonTime(addDays(today, 8), 0)), inArray(schema.bookings.status, ["confirmed", "on_the_way", "arrived", "in_progress", "completed"])))
    .orderBy(asc(schema.bookings.startsAt));
  const [svcs, custs, vehs] = await Promise.all([db.select().from(schema.services), db.select().from(schema.customers), db.select().from(schema.vehicles)]);
  const jobs: DJob[] = rows
    .filter((b) => b.status !== "completed" || londonDateStr(b.startsAt) === today)
    .map((b) => {
      const c = custs.find((x) => x.id === b.customerId)!, v = vehs.find((x) => x.id === b.vehicleId)!;
      return { id: b.id, code: b.code, status: b.status, when: fmt.time(b.startsAt), day: londonDateStr(b.startsAt) === today ? "Today" : fmt.day(b.startsAt), service: svcs.find((s) => s.id === b.serviceId)?.name ?? "", addons: b.addons.map((a) => a.name).join(", "), car: `${v.make} ${v.model}${v.colour ? `, ${v.colour}` : ""}`, customer: c.name, phone: c.phone, address: b.address, postcode: b.postcode, parking: b.parkingNotes, balance: gbp(b.priceTotal - b.depositAmount), balancePaid: b.balancePaid, notes: b.internalNotes, eta: b.etaMinutes && b.etaAt ? `${b.etaMinutes} minutes away at ${fmt.time(b.etaAt)}` : null };
    });
  return (
    <div className="max-w-xl mx-auto px-4 py-6 flex flex-col gap-5">
      <header className="flex items-center justify-between"><Logo width={84} /><form action={logout}><button className="text-sm text-muted underline">Sign out</button></form></header>
      <div><div className="label">Hi {me?.name}</div><h1 className="display text-3xl mt-1">Your jobs</h1></div>
      {jobs.length === 0 && <p className="text-muted">No jobs in the next 7 days.</p>}
      {jobs.map((j) => <JobCard key={j.id} job={j} />)}
    </div>
  );
}
