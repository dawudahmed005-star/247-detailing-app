import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import Link from "next/link";
import { getDb, schema } from "@/lib/db";
import { fmt } from "@/lib/time";
import { price } from "@/lib/pricing";
import { TrackLive } from "@/components/track/TrackLive";
import { whatsappLink } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your booking", robots: { index: false } };

export default async function Track({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const db = await getDb();
  const [b] = await db.select().from(schema.bookings).where(eq(schema.bookings.code, code));
  if (!b) notFound();
  const [svc] = await db.select().from(schema.services).where(eq(schema.services.id, b.serviceId));
  const [veh] = await db.select().from(schema.vehicles).where(eq(schema.vehicles.id, b.vehicleId));
  const [det] = b.detailerId ? await db.select().from(schema.detailers).where(eq(schema.detailers.id, b.detailerId)) : [];
  const initial = { status: b.status, etaMinutes: b.etaMinutes, etaAt: b.etaAt?.toISOString() ?? null };
  return (
    <div className="wrap max-w-4xl py-[clamp(32px,6vw,80px)] pb-32 flex flex-col gap-8">
      <TrackLive code={b.code} initial={initial} startLabel={fmt.long(b.startsAt)} detailerName={det?.name ?? "Your detailer"} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-6 flex flex-col gap-3">
          <div className="label !text-muted">Your booking · {b.code}</div>
          <div className="display text-xl">{svc.name}</div>
          <div className="text-sm text-chrome">{veh.make} {veh.model}{b.addons.length > 0 && ` · ${b.addons.map((a) => a.name).join(", ")}`}</div>
          <div className="text-sm text-chrome">{fmt.long(b.startsAt)}</div>
          <div className="text-sm text-chrome">{b.address}, {b.postcode}</div>
          <div className="text-sm text-muted">{b.depositPaid ? `Deposit paid: ${price(b.depositAmount)} · Balance on the day: ${price(b.priceTotal - b.depositAmount)}` : `Total ${price(b.priceTotal)} · Deposit ${price(b.depositAmount)} due · Balance on the day: ${price(b.priceTotal - b.depositAmount)}`}</div>
        </div>
        <div className="card p-6 flex flex-col gap-3">
          <div className="label !text-muted">Your detailer</div>
          <div className="flex gap-4 items-center">
            {det?.photoUrl ? <img src={det.photoUrl} alt="" className="w-14 h-14 rounded-full object-cover" /> : <div className="w-14 h-14 shrink-0 rounded-full bg-graphite border border-line-2 flex items-center justify-center display text-xl text-ignition">{(det?.name ?? "2").slice(0, 1)}</div>}
            <div><div className="display text-xl">{det?.name ?? "Being assigned"}</div>{det?.bio && !/^Edit (this profile|or switch off)/.test(det.bio) && <div className="text-sm text-muted">{det.bio}</div>}</div>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <a href={whatsappLink(`Hi, it's about booking ${b.code}`)} className="btn btn-outline !min-h-[44px]">Message us</a>
            <a href={`/api/bookings/${b.code}/ics`} className="btn btn-outline !min-h-[44px]">Add to calendar</a>
          </div>
        </div>
      </div>
      <p className="text-sm text-muted">Need to change something? <Link href="/account" className="underline">Move or cancel in your account</Link> up to 24 hours before, or message us. <Link href="/terms" className="underline">Booking terms</Link></p>
    </div>
  );
}
