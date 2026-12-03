import Link from "next/link";
import { and, asc, eq, ne } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { jobRows, between } from "@/lib/adminData";
import { addDays, fmt, londonDateStr, londonTime, londonWeekday } from "@/lib/time";
import { PageHead, Status } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function Schedule({ searchParams }: { searchParams: Promise<{ week?: string }> }) {
  const sp = await searchParams;
  const today = londonDateStr();
  const base = sp.week && /^\d{4}-\d{2}-\d{2}$/.test(sp.week) ? sp.week : addDays(today, -((londonWeekday(new Date()) + 6) % 7));
  const days = Array.from({ length: 7 }, (_, i) => addDays(base, i));
  const db = await getDb();
  const ds = await db.select().from(schema.detailers).where(eq(schema.detailers.active, true)).orderBy(asc(schema.detailers.name));
  const rows = await jobRows(and(between(londonTime(base, 0), londonTime(addDays(base, 7), 0)), ne(schema.bookings.status, "cancelled"), ne(schema.bookings.status, "pending_payment")));
  return (
    <div>
      <PageHead title="Schedule" sub={`Week of ${new Date(base + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })}`}
        action={<div className="flex gap-2"><Link className="btn btn-outline !min-h-[42px]" href={`/admin/schedule?week=${addDays(base, -7)}`}>← Previous</Link><Link className="btn btn-outline !min-h-[42px]" href="/admin/schedule">This week</Link><Link className="btn btn-outline !min-h-[42px]" href={`/admin/schedule?week=${addDays(base, 7)}`}>Next →</Link></div>} />
      <div className="card overflow-x-auto">
        <table className="w-full text-sm border-collapse min-w-[900px]">
          <thead><tr><th className="p-3 text-left font-medium text-[#6B6D72] w-40">Detailer</th>{days.map((d) => <th key={d} className={`p-3 text-left font-medium ${d === today ? "text-[#C2370A]" : "text-[#6B6D72]"}`}>{new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })}</th>)}</tr></thead>
          <tbody>
            {ds.map((det) => (
              <tr key={det.id} className="border-t border-[#efefea] align-top">
                <td className="p-3 font-medium">{det.name}</td>
                {days.map((d) => {
                  const jobs = rows.filter((r) => r.detailerId === det.id && londonDateStr(r.startsAt) === d);
                  return (
                    <td key={d} className={`p-2 ${d === today ? "bg-[#FFF8F5]" : ""}`}>
                      <div className="flex flex-col gap-1.5">
                        {jobs.map((j) => (
                          <Link key={j.id} href={`/admin/jobs/${j.id}`} className="block rounded border border-[#e2e2dd] bg-white p-2 hover:border-[#141416]">
                            <div className="font-semibold">{fmt.time(j.startsAt)}–{fmt.time(j.endsAt)}</div>
                            <div>{j.service}</div>
                            <div className="text-[#6B6D72]">{j.customer} · {j.postcode}</div>
                            <div className="mt-1"><Status s={j.status} /></div>
                          </Link>
                        ))}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
