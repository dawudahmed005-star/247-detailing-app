import { asc } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { saveDetailer } from "../../actions";
import { PageHead, Saved } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

type D = typeof schema.detailers.$inferSelect;

function DetailerForm({ d }: { d?: D }) {
  return (
    <form action={saveDetailer} className="card p-6 grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="id" value={d?.id ?? ""} />
      <label className="field">Name (shown to customers)<input name="name" defaultValue={d?.name} required className="input" /></label>
      <label className="field">App PIN (4+ digits)<input name="pin" defaultValue={d?.pin} required minLength={4} className="input" inputMode="numeric" /></label>
      <label className="field">Phone<input name="phone" defaultValue={d?.phone ?? ""} className="input" /></label>
      <label className="field">Areas covered<input name="areas" defaultValue={d?.areas ?? ""} className="input" /></label>
      <label className="field sm:col-span-2">Short bio<input name="bio" defaultValue={d?.bio ?? ""} className="input" /></label>
      <label className="field sm:col-span-2">Photo URL (optional)<input name="photoUrl" defaultValue={d?.photoUrl ?? ""} className="input" placeholder="https://…" /></label>
      <label className="flex gap-2 items-center text-sm"><input type="checkbox" name="active" defaultChecked={d ? d.active : true} className="w-4 h-4" />Active (bookable)</label>
      <div className="sm:col-span-2"><button className="btn btn-primary !min-h-[44px]">{d ? "Save" : "Add detailer"}</button></div>
    </form>
  );
}

export default async function Detailers({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const db = await getDb();
  const ds = await db.select().from(schema.detailers).orderBy(asc(schema.detailers.id));
  return (
    <div className="max-w-3xl flex flex-col gap-5">
      <PageHead title="Detailers" sub="Each detailer signs in to the detailer app at /detailer with their PIN." />
      <Saved show={sp.saved} />
      {sp.error && <p className="text-[#C2370A]">Add a name and a PIN of at least 4 digits.</p>}
      {ds.map((d) => <DetailerForm key={d.id} d={d} />)}
      <h2 className="text-lg font-semibold mt-4">Add a detailer</h2>
      <DetailerForm />
    </div>
  );
}
