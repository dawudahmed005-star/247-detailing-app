import { desc } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { setEnquiryStatus } from "../../actions";
import { fmt } from "@/lib/time";
import { PageHead } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function Enquiries() {
  const db = await getDb();
  const rows = await db.select().from(schema.enquiries).orderBy(desc(schema.enquiries.createdAt)).limit(300);
  return (
    <div className="max-w-5xl">
      <PageHead title="Enquiries" sub="Photo quotes and messages from the website." />
      <div className="flex flex-col gap-4">
        {rows.length === 0 && <div className="card p-6 text-[#6B6D72]">No enquiries yet.</div>}
        {rows.map((e) => (
          <div key={e.id} className={`card p-5 flex flex-col gap-3 ${e.status === "new" ? "!border-[#A8862A]" : ""}`}>
            <div className="flex flex-wrap justify-between gap-3">
              <div><div className="font-semibold">{e.name} <span className="font-normal text-[#6B6D72]">· {fmt.day(e.createdAt)} {fmt.time(e.createdAt)}</span></div>
                <div className="text-sm">{[e.phone, e.email, e.postcode].filter(Boolean).join(" · ")}</div>
                <div className="text-sm text-[#6B6D72]">{[e.car, e.service].filter(Boolean).join(" · ")}</div></div>
              <form action={setEnquiryStatus} className="flex gap-2 items-start"><input type="hidden" name="id" value={e.id} /><select name="status" defaultValue={e.status} className="input !min-h-[36px] !text-sm">{["new", "contacted", "quoted", "booked", "closed"].map((s) => <option key={s}>{s}</option>)}</select><button className="btn btn-outline !min-h-[36px] !px-3 !text-sm">Set</button></form>
            </div>
            {e.message && <p className="text-sm whitespace-pre-wrap">{e.message}</p>}
            {e.photos.length > 0 && <div className="flex flex-wrap gap-2">{e.photos.map((p) => <a key={p} href={`/api/enquiry-photo/${p}`} target="_blank"><img src={`/api/enquiry-photo/${p}`} alt="Customer photo" className="w-36 h-28 object-cover rounded border border-[#e2e2dd]" /></a>)}</div>}
            <div className="flex gap-3 text-sm">{e.phone && <a className="underline" href={`https://wa.me/${e.phone.replace(/\D/g, "").replace(/^0/, "44")}`} target="_blank">Reply on WhatsApp ↗</a>}{e.email && <a className="underline" href={`mailto:${e.email}`}>Email</a>}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
