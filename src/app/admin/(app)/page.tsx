import Link from "next/link";
import { and, count, eq, gte, inArray, sql } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { jobRows, between } from "@/lib/adminData";
import { addDays, londonDateStr, londonTime, londonWeekday } from "@/lib/time";
import { gbp } from "@/lib/pricing";
import { PageHead, Stat } from "@/components/admin/ui";
import { JobTable } from "@/components/admin/JobTable";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const db = await getDb();
  const today = londonDateStr();
  const wd = londonWeekday(new Date());
  const weekStart = londonTime(addDays(today, -((wd + 6) % 7)), 0);
  const monthStart = londonTime(today.slice(0, 8) + "01", 0);
  const live = inArray(schema.bookings.status, ["confirmed", "on_the_way", "arrived", "in_progress", "completed"]);

  const [todayJobs, upcoming, [week], [month], [outstanding], [mrr], [newEnq], [awaiting]] = await Promise.all([
    jobRows(and(between(londonTime(today, 0), londonTime(addDays(today, 1), 0)))),
    jobRows(and(between(londonTime(addDays(today, 1), 0), londonTime(addDays(today, 8), 0)), live)),
    db.select({ v: sql<number>`coalesce(sum(${schema.bookings.priceTotal}),0)::int`, n: count() }).from(schema.bookings).where(and(gte(schema.bookings.startsAt, weekStart), live)),
    db.select({ v: sql<number>`coalesce(sum(${schema.bookings.priceTotal}),0)::int`, n: count() }).from(schema.bookings).where(and(gte(schema.bookings.startsAt, monthStart), live)),
    db.select({ v: sql<number>`coalesce(sum(${schema.bookings.priceTotal} - ${schema.bookings.depositAmount}),0)::int` }).from(schema.bookings).where(and(eq(schema.bookings.status, "completed"), eq(schema.bookings.balancePaid, false))),
    db.select({ v: sql<number>`coalesce(sum(${schema.memberships.priceMonthly}),0)::int`, n: count() }).from(schema.memberships).where(eq(schema.memberships.status, "active")),
    db.select({ n: count() }).from(schema.enquiries).where(eq(schema.enquiries.status, "new")),
    db.select({ n: count() }).from(schema.bookings).where(eq(schema.bookings.status, "pending_payment")),
  ]);

  return (
    <div>
      <PageHead title="Dashboard" sub={new Date().toLocaleDateString("en-GB", { timeZone: "Europe/London", weekday: "long", day: "numeric", month: "long" })} action={<Link href="/admin/jobs/new" className="btn btn-primary">Add a job</Link>} />
      <div className="grid gap-4 grid-cols-2 xl:grid-cols-6 mb-8">
        <Stat label="Jobs today" value={String(todayJobs.filter((j) => j.status !== "cancelled").length)} href="/admin/jobs?view=today" />
        <Stat label="Booked this week" value={gbp(week.v)} note={`${week.n} ${week.n === 1 ? "job" : "jobs"}`} />
        <Stat label="Booked this month" value={gbp(month.v)} note={`${month.n} ${month.n === 1 ? "job" : "jobs"}`} />
        <Stat label="Balances to collect" value={gbp(outstanding.v)} note="Completed, not marked paid" href="/admin/jobs?view=unpaid" />
        <Stat label="Memberships" value={`${gbp(mrr.v)}/mo`} note={`${mrr.n} active`} href="/admin/memberships" />
        <Stat label="New enquiries" value={String(newEnq.n)} note={awaiting.n ? `${awaiting.n} bookings awaiting deposit` : undefined} href="/admin/enquiries" />
      </div>
      <h2 className="text-lg font-semibold mb-3">Today</h2>
      <JobTable rows={todayJobs} empty="Nothing booked today." />
      <h2 className="text-lg font-semibold mb-3 mt-8">Next 7 days</h2>
      <JobTable rows={upcoming} empty="Nothing booked in the next week yet." />
    </div>
  );
}
