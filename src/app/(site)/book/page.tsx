import type { Metadata } from "next";
import { getCatalog } from "@/lib/catalog";
import { BookingFlow } from "@/components/booking/BookingFlow";
import { londonDateStr } from "@/lib/time";
import { currentCustomerId } from "@/lib/session";
import { ownBooking } from "@/lib/account";
import { getDb, schema } from "@/lib/db";
import { eq } from "drizzle-orm";
import { stripeEnabled } from "@/lib/stripe";
import { regLookupEnabled } from "@/lib/regLookup";
import type { Prefill } from "@/components/booking/BookingFlow";

export const metadata: Metadata = { title: "Book a detail", description: "Book mobile car valeting and detailing in London. Pick your car type, see your price, add extras and choose a time." };
export const dynamic = "force-dynamic";

export default async function BookPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const catalog = await getCatalog();
  // Signed-in customers get their details filled in; "Book again" also copies the car, package, extras, address and detailer.
  let prefill: Prefill | undefined;
  const cid = await currentCustomerId();
  if (cid) {
    const db = await getDb();
    const [c] = await db.select().from(schema.customers).where(eq(schema.customers.id, cid));
    if (c) prefill = { you: { name: c.name, email: c.email, phone: c.phone } };
    const row = sp.again ? await ownBooking(cid, sp.again) : null;
    if (row && prefill) {
      const { b, vehicle } = row;
      prefill = { ...prefill, again: true, size: vehicle.size, car: { make: vehicle.make, model: vehicle.model, colour: vehicle.colour ?? "", reg: vehicle.reg ?? "" },
        serviceId: catalog.services.some((s) => s.id === b.serviceId) ? b.serviceId : undefined, addonIds: b.addons.map((a) => a.id).filter((id) => catalog.addons.some((x) => x.id === id)),
        postcode: b.postcode, address: b.address, parking: b.parkingNotes ?? "", detailerId: catalog.detailers.some((d) => d.id === b.detailerId) ? b.detailerId : null };
    }
  }
  return (
    <div className="wrap py-[clamp(32px,5vw,64px)] pb-32">
      <div className="flex flex-col gap-3 mb-8">
        <div className="label">Book a detail</div>
        <h1 className="display text-[clamp(34px,5vw,64px)] leading-[1]">Your car, your time.</h1>
        {prefill?.again && <p className="text-chrome">Same car, package and address as last time. Just pick a time.</p>}
        {sp.cancelled && <p className="text-ignition">Payment was cancelled, so nothing was booked. Your details are below if you want to try again.</p>}
        <p className="text-chrome max-w-2xl">Book online for 7am to 7pm. Need us between 7pm and 7am? Message us on WhatsApp: out-of-hours prices vary, and we agree the price with you first.</p>
      </div>
      <BookingFlow catalog={catalog} initialService={sp.service} initialSize={sp.size} today={londonDateStr()} prefill={prefill} payOnline={stripeEnabled()} regLookup={regLookupEnabled()} />
    </div>
  );
}
