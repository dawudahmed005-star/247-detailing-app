import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { updateJob } from "../../../actions";
import { STATUSES, STATUS_LABEL } from "@/lib/jobs";
import { gbp, SIZES } from "@/lib/pricing";
import { fmt, londonDateStr } from "@/lib/time";
import { PageHead, Saved, Status } from "@/components/admin/ui";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function Job({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const id = Number((await params).id);
  const { saved } = await searchParams;
  const db = await getDb();
  const [b] = await db.select().from(schema.bookings).where(eq(schema.bookings.id, id));
  if (!b) notFound();
  const [[c], [v], [s], ds, msgs, pings] = await Promise.all([
    db.select().from(schema.customers).where(eq(schema.customers.id, b.customerId)),
    db.select().from(schema.vehicles).where(eq(schema.vehicles.id, b.vehicleId)),
    db.select().from(schema.services).where(eq(schema.services.id, b.serviceId)),
    db.select().from(schema.detailers).orderBy(asc(schema.detailers.name)),
    db.select().from(schema.messages).where(eq(schema.messages.bookingId, id)).orderBy(desc(schema.messages.createdAt)),
    db.select().from(schema.locationPings).where(eq(schema.locationPings.bookingId, id)).orderBy(desc(schema.locationPings.createdAt)).limit(1),
  ]);
  const time = fmt.time(b.startsAt);
  const timeline = [["Booked", b.createdAt], ["On the way", b.onWayAt], ["Arrived", b.arrivedAt], ["Started", b.startedAt], ["Completed", b.completedAt]] as const;
  return (
    <div className="max-w-5xl">
      <Link href="/admin/jobs" className="text-sm text-[#6B6D72] hover:underline">← Jobs</Link>
      <PageHead title={`${s.name} · ${c.name}`} sub={`${fmt.long(b.startsAt)} · ${b.code}`} action={<Status s={b.status} />} />
      <Saved show={saved} />
      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr] items-start">
        <form action={updateJob} className="card p-6 flex flex-col gap-4">
          <input type="hidden" name="id" value={b.id} />
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="field">Status<select name="status" defaultValue={b.status} className="input">{STATUSES.map((x) => <option key={x} value={x}>{STATUS_LABEL[x]}</option>)}</select></label>
            <label className="field">Detailer<select name="detailerId" defaultValue={b.detailerId ?? ""} className="input"><option value="">Unassigned</option>{ds.map((d) => <option key={d.id} value={d.id}>{d.name}{d.active ? "" : " (inactive)"}</option>)}</select></label>
            <label className="field">Date<input type="date" name="date" defaultValue={londonDateStr(b.startsAt)} className="input" /></label>
            <label className="field">Start time<input type="time" name="time" defaultValue={time} className="input" /></label>
            <label className="field">Total price (£)<input name="priceTotal" defaultValue={(b.priceTotal / 100).toFixed(2)} className="input" inputMode="decimal" /></label>
            <div className="flex flex-col gap-2 justify-end pb-1 text-sm">
              <label className="flex gap-2 items-center"><input type="checkbox" name="depositPaid" defaultChecked={b.depositPaid} className="w-4 h-4" />Deposit paid ({gbp(b.depositAmount)})</label>
              <label className="flex gap-2 items-center"><input type="checkbox" name="balancePaid" defaultChecked={b.balancePaid} className="w-4 h-4" />Balance paid ({gbp(b.priceTotal - b.depositAmount)})</label>
            </div>
          </div>
          <label className="field">Internal notes<textarea name="internalNotes" rows={3} defaultValue={b.internalNotes ?? ""} className="input" /></label>
          <div className="flex flex-wrap gap-3 items-center"><button className="btn btn-primary">Save</button><span className="text-xs text-[#6B6D72]">Changing status to On the way, Arrived, Completed or Cancelled texts the customer.</span></div>
        </form>
        <div className="flex flex-col gap-5">
          <div className="card p-6 flex flex-col gap-2 text-sm">
            <div className="font-semibold text-base">Customer</div>
            <Link href={`/admin/customers/${c.id}`} className="underline">{c.name}</Link>
            <a href={`tel:${c.phone}`}>{c.phone}</a><a href={`mailto:${c.email}`}>{c.email}</a>
            <div className="font-semibold text-base mt-3">Car</div>
            <div>{v.make} {v.model}{v.colour && `, ${v.colour}`}{v.reg && ` · ${v.reg}`} · {SIZES.find((x) => x.id === v.size)?.short}</div>
            <div className="font-semibold text-base mt-3">Where</div>
            <div>{b.address}, {b.postcode}</div>
            {b.parkingNotes && <div className="text-[#6B6D72]">{b.parkingNotes}</div>}
            <div className="font-semibold text-base mt-3">Job</div>
            <div>{s.name}{b.addons.length > 0 && ` + ${b.addons.map((a) => `${a.name} (${gbp(a.price)})`).join(", ")}`}</div>
            {b.completionNotes && <div className="text-[#6B6D72]">Detailer notes: {b.completionNotes}</div>}
            <div className="flex flex-wrap gap-3 mt-3"><a className="underline" href={`${site.url}/track/${b.code}`} target="_blank">Customer tracking page ↗</a><a className="underline" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.address + ", " + b.postcode)}`} target="_blank">Map ↗</a></div>
            {pings[0] && <div className="text-xs text-[#6B6D72]">Last location {fmt.time(pings[0].createdAt)}</div>}
          </div>
          <div className="card p-6 text-sm flex flex-col gap-1.5">
            <div className="font-semibold text-base mb-1">Timeline</div>
            {timeline.map(([l, t]) => <div key={l} className="flex justify-between"><span>{l}</span><span className="text-[#6B6D72]">{t ? `${fmt.day(t)} ${fmt.time(t)}` : "—"}</span></div>)}
          </div>
          <div className="card p-6 text-sm flex flex-col gap-3">
            <div className="font-semibold text-base">Messages</div>
            {msgs.length === 0 && <div className="text-[#6B6D72]">None yet.</div>}
            {msgs.map((m) => <div key={m.id} className="border-t border-[#efefea] pt-2"><div className="text-xs text-[#6B6D72]">{m.channel.toUpperCase()} to {m.recipient} · {fmt.day(m.createdAt)} {fmt.time(m.createdAt)} · {m.sent ? "sent" : "logged only"}</div><div className="whitespace-pre-wrap">{m.body}</div></div>)}
          </div>
        </div>
      </div>
    </div>
  );
}
