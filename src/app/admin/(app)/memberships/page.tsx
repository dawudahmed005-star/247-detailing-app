import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { setMembershipStatus } from "../../actions";
import { gbp, PLANS } from "@/lib/pricing";
import { fmt } from "@/lib/time";
import { PageHead, Stat } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function Memberships() {
  const db = await getDb();
  const rows = await db.select({ m: schema.memberships, c: schema.customers }).from(schema.memberships).innerJoin(schema.customers, eq(schema.customers.id, schema.memberships.customerId)).orderBy(desc(schema.memberships.startedAt));
  const active = rows.filter((r) => r.m.status === "active");
  return (
    <div className="max-w-5xl">
      <PageHead title="Memberships" />
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4 mb-6">
        <Stat label="Active members" value={String(active.length)} />
        <Stat label="Monthly recurring" value={gbp(active.reduce((s, r) => s + r.m.priceMonthly, 0))} />
        {PLANS.slice(0, 2).map((p) => <Stat key={p.id} label={p.name} value={String(active.filter((r) => r.m.plan === p.id).length)} />)}
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-[#6B6D72] border-b border-[#e2e2dd]"><tr><th className="p-3 font-medium">Member</th><th className="p-3 font-medium">Plan</th><th className="p-3 font-medium">Postcode</th><th className="p-3 font-medium">Since</th><th className="p-3 font-medium">Status</th></tr></thead>
          <tbody>
            {rows.map(({ m, c }) => (
              <tr key={m.id} className="border-b border-[#efefea] last:border-0">
                <td className="p-3"><Link href={`/admin/customers/${c.id}`} className="font-medium hover:underline">{c.name}</Link><div className="text-[#6B6D72]">{c.phone}</div></td>
                <td className="p-3">{PLANS.find((p) => p.id === m.plan)?.name} · {gbp(m.priceMonthly)}/mo</td>
                <td className="p-3">{m.postcode}</td><td className="p-3">{fmt.date(m.startedAt)}</td>
                <td className="p-3"><form action={setMembershipStatus} className="flex gap-2"><input type="hidden" name="id" value={m.id} /><select name="status" defaultValue={m.status} className="input !min-h-[36px] !text-sm">{["pending", "active", "paused", "cancelled"].map((s) => <option key={s}>{s}</option>)}</select><button className="btn btn-outline !min-h-[36px] !px-3 !text-sm">Set</button></form></td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <div className="p-6 text-[#6B6D72]">No members yet.</div>}
      </div>
      <p className="text-sm text-[#6B6D72] mt-4">With Stripe connected, billing and cancellations update here automatically. Without it, set statuses by hand.</p>
    </div>
  );
}
