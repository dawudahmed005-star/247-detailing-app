import { asc, desc } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { saveAddon, saveService } from "../../actions";
import { PageHead, Saved } from "@/components/admin/ui";

export const dynamic = "force-dynamic";
const pounds = (p: number) => (p / 100).toFixed(2).replace(/\.00$/, "");

export default async function Services({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const db = await getDb();
  const [svcs, ads] = await Promise.all([db.select().from(schema.services).orderBy(desc(schema.services.active), asc(schema.services.sort)), db.select().from(schema.addons).orderBy(asc(schema.addons.sort))]);
  return (
    <div className="max-w-5xl flex flex-col gap-5">
      <PageHead title="Services & prices" sub="Changes show on the website and in booking straight away. Customers book 7am to 7pm online; out-of-hours (7pm–7am) jobs come in on WhatsApp and are priced by you." />
      <Saved show={saved} />
      {svcs.map((s) => (
        <form key={s.id} action={saveService} className="card p-6 grid gap-4 md:grid-cols-4">
          <input type="hidden" name="id" value={s.id} />
          <label className="field md:col-span-2">Name{!s.active && " (off sale)"}<input name="name" defaultValue={s.name} className="input" /></label>
          <label className="field">Duration (minutes)<input name="durationMins" type="number" defaultValue={s.durationMins} className="input" /></label>
          <div className="flex flex-col gap-2 justify-end text-sm"><label className="flex gap-2 items-center"><input type="checkbox" name="active" defaultChecked={s.active} className="w-4 h-4" />On sale</label><label className="flex gap-2 items-center"><input type="checkbox" name="featured" defaultChecked={s.featured} className="w-4 h-4" />Highlight</label></div>
          <label className="field">City car (£)<input name="priceSmall" defaultValue={pounds(s.priceSmall ?? s.priceStandard)} className="input" /></label>
          <label className="field">Hatchback, saloon, coupé, small SUV (£)<input name="priceMedium" defaultValue={pounds(s.priceMedium ?? s.priceStandard)} className="input" /></label>
          <label className="field">Estate, SUV, large saloon (£)<input name="priceLarge" defaultValue={pounds(s.priceLarge ?? s.priceSuv)} className="input" /></label>
          <label className="field">4x4, MPV, van (£)<input name="priceXl" defaultValue={pounds(s.priceXl ?? s.priceSupercar)} className="input" /></label>
          <label className="field">Type<select name="category" defaultValue={s.category} className="input"><option value="valet">Valeting</option><option value="detail">Detailing and protection</option></select></label>
          <label className="flex gap-2 items-center text-sm md:col-span-2"><input type="checkbox" name="nightOk" defaultChecked={s.nightOk} className="w-4 h-4" />Offered out of hours (7pm–7am) when customers message on WhatsApp. Jobs over 4 hours never are.</label>
          <div className="grid grid-cols-2 gap-2">
            <label className="field">Deposit<select name="depositType" defaultValue={s.depositType} className="input"><option value="flat">£ fixed</option><option value="percent">% of total</option></select></label>
            <label className="field">Amount<input name="depositValue" defaultValue={s.depositType === "percent" ? s.depositValue : pounds(s.depositValue)} className="input" /></label>
          </div>
          <label className="field md:col-span-4">One-line summary<input name="summary" defaultValue={s.summary} className="input" /></label>
          <label className="field md:col-span-4">Highlights (one per line)<textarea name="includes" rows={4} defaultValue={s.includes} className="input !py-3" /></label>
          <label className="field md:col-span-4">Read more: full details (“# Heading” lines, “- item” lines, other lines are notes)<textarea name="details" rows={10} defaultValue={s.details ?? ""} className="input !py-3 font-mono text-sm" /></label>
          <div><button className="btn btn-primary !min-h-[44px]">Save {s.name}</button></div>
        </form>
      ))}
      <h2 className="text-lg font-semibold mt-4">Add-ons</h2>
      {[...ads, null].map((a, i) => (
        <form key={a?.id ?? `new${i}`} action={saveAddon} className="card p-5 grid gap-3 md:grid-cols-[1.2fr_2fr_0.7fr_0.7fr_auto_auto] items-end">
          <input type="hidden" name="id" value={a?.id ?? ""} />
          <label className="field">Name<input name="name" defaultValue={a?.name} className="input" placeholder={a ? undefined : "New add-on"} /></label>
          <label className="field">Description<input name="description" defaultValue={a?.description ?? ""} className="input" /></label>
          <label className="field">Price (£)<input name="price" defaultValue={a ? pounds(a.price) : ""} className="input" /></label>
          <label className="field">Minutes<input name="durationMins" type="number" defaultValue={a?.durationMins ?? 30} className="input" /></label>
          <label className="flex gap-2 items-center text-sm pb-3"><input type="checkbox" name="active" defaultChecked={a ? a.active : true} className="w-4 h-4" />On</label>
          <button className="btn btn-outline !min-h-[48px]">{a ? "Save" : "Add"}</button>
        </form>
      ))}
    </div>
  );
}
