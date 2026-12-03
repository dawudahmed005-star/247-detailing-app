import Link from "next/link";
import { desc, ilike, or, sql } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { gbp } from "@/lib/pricing";
import { fmt } from "@/lib/time";
import { PageHead } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function Customers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q || "").trim();
  const db = await getDb();
  const c = schema.customers;
  const rows = await db
    .select({
      id: c.id, name: c.name, email: c.email, phone: c.phone, createdAt: c.createdAt,
      jobs: sql<number>`(select count(*)::int from bookings b where b.customer_id = ${c.id} and b.status in ('confirmed','on_the_way','arrived','in_progress','completed'))`,
      spend: sql<number>`(select coalesce(sum(price_total),0)::int from bookings b where b.customer_id = ${c.id} and b.status = 'completed')`,
      last: sql<Date | null>`(select max(starts_at) from bookings b where b.customer_id = ${c.id} and b.status <> 'cancelled')`,
      member: sql<boolean>`exists(select 1 from memberships m where m.customer_id = ${c.id} and m.status = 'active')`,
    })
    .from(c)
    .where(q ? or(ilike(c.name, `%${q}%`), ilike(c.email, `%${q}%`), ilike(c.phone, `%${q}%`)) : undefined)
    .orderBy(desc(c.createdAt))
    .limit(500);
  return (
    <div>
      <PageHead title="Customers" sub={`${rows.length} shown`} />
      <form className="mb-5 flex gap-2 max-w-md"><input name="q" defaultValue={q} placeholder="Search name, email or phone" className="input flex-1" /><button className="btn btn-outline !min-h-[48px]">Search</button></form>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-[#6B6D72] border-b border-[#e2e2dd]"><tr><th className="p-3 font-medium">Name</th><th className="p-3 font-medium">Contact</th><th className="p-3 font-medium">Jobs</th><th className="p-3 font-medium">Spent</th><th className="p-3 font-medium">Last booking</th><th className="p-3 font-medium">Member</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-[#efefea] last:border-0 hover:bg-[#fafaf8]">
                <td className="p-3"><Link href={`/admin/customers/${r.id}`} className="font-medium hover:underline">{r.name}</Link></td>
                <td className="p-3">{r.phone}<div className="text-[#6B6D72]">{r.email}</div></td>
                <td className="p-3">{r.jobs}</td><td className="p-3 font-mono">{gbp(r.spend)}</td>
                <td className="p-3">{r.last ? fmt.date(new Date(r.last)) : "—"}</td><td className="p-3">{r.member ? "Yes" : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <div className="p-6 text-[#6B6D72]">No customers yet. They appear here as soon as someone books.</div>}
      </div>
    </div>
  );
}
