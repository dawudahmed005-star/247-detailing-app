import Link from "next/link";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { getDb, schema } from "@/lib/db";
import { confirmBooking } from "@/lib/bookings";
import { stripe, stripeEnabled } from "@/lib/stripe";
import { price, vehicleType } from "@/lib/pricing";
import { fmt } from "@/lib/time";
import { Arrow, Check } from "@/components/icons";

export const dynamic = "force-dynamic";
export const metadata = { title: "Booking confirmed", robots: { index: false } };

export default async function Confirmed({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const db = await getDb();
  const [b0] = await db.select().from(schema.bookings).where(eq(schema.bookings.code, sp.code || ""));
  if (!b0) notFound();
  let b = b0;
  if (!b.depositPaid && sp.session_id && stripeEnabled()) {
    const s = await stripe().checkout.sessions.retrieve(sp.session_id);
    if (s.payment_status === "paid" && s.metadata?.booking_code === b.code) b = (await confirmBooking(b.code))!;
  }
  const [svc] = await db.select().from(schema.services).where(eq(schema.services.id, b.serviceId));
  const [det] = b.detailerId ? await db.select().from(schema.detailers).where(eq(schema.detailers.id, b.detailerId)) : [];
  const confirmed = b.status !== "pending_payment";
  const lines = b.breakdown?.length ? b.breakdown : [{ label: svc.name, amount: b.priceTotal, kind: "package" }];
  return (
    <div className="wrap max-w-3xl py-[clamp(40px,7vw,96px)] pb-32 flex flex-col gap-8">
      {confirmed ? (
        <div className="flex flex-col gap-4">
          <div className="w-14 h-14 rounded-full bg-ignition text-ink flex items-center justify-center"><Check size={28} /></div>
          <h1 className="display text-[clamp(34px,5vw,60px)] leading-none">You’re booked in.</h1>
          <p className="text-lg text-chrome">Booking reference <span className="font-mono text-bone">{b.code}</span>. Your detailer will message you with how far away they are on the day.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4"><h1 className="display text-4xl">Waiting for your payment…</h1><p className="text-chrome">If you’ve paid, this page will update in a moment. <Link href={`/book/confirmed?code=${b.code}`} className="underline">Refresh</Link></p></div>
      )}
      <div className="card p-6 grid gap-x-6 gap-y-3 sm:grid-cols-[150px_1fr] text-[15px]">
        <div className="text-muted">When</div><div>{fmt.long(b.startsAt)}</div>
        <div className="text-muted">Where</div><div>{b.address}, {b.postcode}</div>
        {b.vehicleType && <><div className="text-muted">Car type</div><div>{vehicleType(b.vehicleType)?.label}</div></>}
        {det && <><div className="text-muted">Detailer</div><div>{det.name}</div></>}
      </div>
      <div className="card p-6 flex flex-col gap-2.5 text-[15px]">
        {lines.map((l, i) => <div key={i} className="flex justify-between gap-4"><span className={l.kind === "package" ? "" : "text-chrome"}>{l.label}</span><span className="font-mono">{price(l.amount)}</span></div>)}
        <div className="flex justify-between gap-4 border-t border-line pt-3 mt-1 font-semibold text-lg"><span>Total</span><span className="font-mono text-ignition">{price(b.priceTotal)}</span></div>
        <p className="text-sm text-muted">{b.depositAmount <= 0 ? `Welcome back: no deposit needed. The full ${price(b.priceTotal)} is paid on the day, once the job is done.` : b.depositPaid ? `Deposit paid: ${price(b.depositAmount)}. Balance due on the day: ${price(b.priceTotal - b.depositAmount)}.` : `As this is your first booking with us, a ${price(b.depositAmount)} deposit secures your slot. We’ll message you shortly with how to pay it. The balance of ${price(b.priceTotal - b.depositAmount)} is paid on the day.`}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link href={`/track/${b.code}`} className="btn btn-primary">Follow your booking <Arrow /></Link>
        <Link href="/account" className="btn btn-outline">My bookings</Link>
        <a href={`/api/bookings/${b.code}/ics`} className="btn btn-outline">Add to calendar</a>
      </div>
    </div>
  );
}
