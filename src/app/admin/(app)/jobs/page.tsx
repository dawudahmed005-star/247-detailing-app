import Link from "next/link";
import { and, eq, gte, lt, ne } from "drizzle-orm";
import { schema } from "@/lib/db";
import { jobRows, between } from "@/lib/adminData";
import { addDays, londonDateStr, londonTime } from "@/lib/time";
import { PageHead } from "@/components/admin/ui";
import { JobTable } from "@/components/admin/JobTable";

export const dynamic = "force-dynamic";
const VIEWS = [["upcoming", "Upcoming"], ["today", "Today"], ["past", "Past"], ["unpaid", "Balance due"], ["pending", "Awaiting deposit"], ["cancelled", "Cancelled"], ["all", "All"]];

export default async function Jobs({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const view = (await searchParams).view || "upcoming";
  const today = londonDateStr();
  const now = new Date();
  const b = schema.bookings;
  const where = {
    upcoming: and(gte(b.startsAt, londonTime(today, 0)), ne(b.status, "cancelled"), ne(b.status, "pending_payment")),
    today: between(londonTime(today, 0), londonTime(addDays(today, 1), 0)),
    past: and(lt(b.startsAt, now), ne(b.status, "pending_payment")),
    unpaid: and(eq(b.status, "completed"), eq(b.balancePaid, false)),
    pending: eq(b.status, "pending_payment"),
    cancelled: eq(b.status, "cancelled"),
    all: undefined,
  }[view];
  const rows = await jobRows(where, view === "past" || view === "all" || view === "cancelled" ? "desc" : "asc");
  return (
    <div>
      <PageHead title="Jobs" action={<Link href="/admin/jobs/new" className="btn btn-primary">Add a job</Link>} />
      <div className="flex flex-wrap gap-2 mb-5">
        {VIEWS.map(([v, l]) => <Link key={v} href={`/admin/jobs?view=${v}`} className={`px-3.5 py-2 rounded-full border text-sm ${view === v ? "bg-[#141416] text-white border-[#141416]" : "border-[#d4d4cf] bg-white"}`}>{l}</Link>)}
      </div>
      <JobTable rows={rows} />
    </div>
  );
}
