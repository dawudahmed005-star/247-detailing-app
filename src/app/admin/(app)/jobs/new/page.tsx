import { asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { createJob } from "../../../actions";
import { SIZES } from "@/lib/pricing";
import { londonDateStr } from "@/lib/time";
import { PageHead } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function NewJob({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const db = await getDb();
  const [svcs, ds] = await Promise.all([db.select().from(schema.services).orderBy(asc(schema.services.sort)), db.select().from(schema.detailers).where(eq(schema.detailers.active, true))]);
  return (
    <div className="max-w-3xl">
      <PageHead title="Add a job" sub="For phone, WhatsApp or walk-up bookings. Prices fill in from your price list unless you set one." />
      {error && <p className="mb-4 text-[#C2370A]">Check the postcode.</p>}
      <form action={createJob} className="card p-6 grid gap-4 sm:grid-cols-2">
        <label className="field">Customer name<input name="name" required className="input" /></label>
        <label className="field">Phone<input name="phone" required className="input" /></label>
        <label className="field">Email<input name="email" type="email" className="input" /></label>
        <label className="field">Postcode<input name="postcode" required className="input uppercase" /></label>
        <label className="field sm:col-span-2">Address<input name="address" className="input" /></label>
        <label className="field">Make<input name="make" className="input" /></label>
        <label className="field">Model<input name="model" className="input" /></label>
        <label className="field">Car size<select name="size" className="input">{SIZES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
        <label className="field">Service<select name="serviceId" className="input">{svcs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        <label className="field">Date<input type="date" name="date" defaultValue={londonDateStr()} required className="input" /></label>
        <label className="field">Start time<input type="time" name="time" defaultValue="09:00" required className="input" /></label>
        <label className="field">Detailer<select name="detailerId" className="input"><option value="">First available</option>{ds.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
        <label className="field">Price (£, optional)<input name="priceTotal" className="input" inputMode="decimal" placeholder="From price list" /></label>
        <label className="field sm:col-span-2">Parking notes<input name="parkingNotes" className="input" /></label>
        <label className="flex gap-2 items-center text-sm"><input type="checkbox" name="depositPaid" className="w-4 h-4" />Deposit already paid</label>
        <div className="sm:col-span-2"><button className="btn btn-primary">Add job</button></div>
      </form>
    </div>
  );
}
