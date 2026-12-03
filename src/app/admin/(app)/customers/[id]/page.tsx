import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { jobRows } from "@/lib/adminData";
import { saveCustomerNotes } from "../../../actions";
import { gbp, PLANS, SIZES } from "@/lib/pricing";
import { PageHead } from "@/components/admin/ui";
import { JobTable } from "@/components/admin/JobTable";

export const dynamic = "force-dynamic";

export default async function Customer({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const db = await getDb();
  const [c] = await db.select().from(schema.customers).where(eq(schema.customers.id, id));
  if (!c) notFound();
  const [vehicles, jobs, members] = await Promise.all([
    db.select().from(schema.vehicles).where(eq(schema.vehicles.customerId, id)),
    jobRows(eq(schema.bookings.customerId, id), "desc"),
    db.select().from(schema.memberships).where(eq(schema.memberships.customerId, id)),
  ]);
  const spent = jobs.filter((j) => j.status === "completed").reduce((s, j) => s + j.priceTotal, 0);
  return (
    <div className="max-w-6xl">
      <Link href="/admin/customers" className="text-sm text-[#6B6D72] hover:underline">← Customers</Link>
      <PageHead title={c.name} sub={`Customer since ${c.createdAt.toLocaleDateString("en-GB", { month: "long", year: "numeric" })} · ${gbp(spent)} completed work`} />
      <div className="grid gap-5 lg:grid-cols-3 mb-8">
        <div className="card p-6 text-sm flex flex-col gap-2"><div className="font-semibold text-base">Contact</div><a href={`tel:${c.phone}`}>{c.phone}</a><a href={`mailto:${c.email}`}>{c.email}</a>
          {c.phone && <a className="underline" href={`https://wa.me/${c.phone.replace(/\D/g, "").replace(/^0/, "44")}`} target="_blank">WhatsApp ↗</a>}</div>
        <div className="card p-6 text-sm flex flex-col gap-2"><div className="font-semibold text-base">Cars</div>
          {vehicles.map((v) => <div key={v.id}>{v.make} {v.model}{v.colour && `, ${v.colour}`}{v.reg && ` · ${v.reg}`} <span className="text-[#6B6D72]">({SIZES.find((s) => s.id === v.size)?.short})</span></div>)}
          {members.length > 0 && <><div className="font-semibold text-base mt-3">Membership</div>{members.map((m) => <div key={m.id}>{PLANS.find((p) => p.id === m.plan)?.name} · {gbp(m.priceMonthly)}/mo · {m.status}</div>)}</>}
        </div>
        <form action={saveCustomerNotes} className="card p-6 flex flex-col gap-3"><input type="hidden" name="id" value={c.id} /><label className="field">Notes (paint condition, preferences, access)<textarea name="notes" rows={5} defaultValue={c.notes ?? ""} className="input" /></label><button className="btn btn-outline self-start !min-h-[42px]">Save notes</button></form>
      </div>
      <h2 className="text-lg font-semibold mb-3">Bookings</h2>
      <JobTable rows={jobs} />
    </div>
  );
}
