import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireCustomer } from "@/lib/session";
import { changeRule, ownBooking } from "@/lib/account";
import { getCatalog } from "@/lib/catalog";
import { price, isOutOfHours } from "@/lib/pricing";
import { fmt, londonDateStr } from "@/lib/time";
import { whatsappLink } from "@/lib/site";
import { Back } from "@/components/icons";
import { Pill } from "@/components/account/Pill";
import { ManageBooking } from "@/components/account/ManageBooking";

export const metadata: Metadata = { title: "Your booking", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function BookingPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const id = await requireCustomer();
  const row = await ownBooking(id, code);
  if (!row) notFound();
  const { b, service, detailer, vehicle } = row;
  const rule = changeRule(b);
  const { detailers } = await getCatalog();
  return (
    <div className="wrap max-w-3xl py-[clamp(32px,5vw,64px)] pb-32 flex flex-col gap-8">
      <Link href="/account" className="inline-flex items-center gap-2 text-chrome hover:text-bone self-start min-h-[44px]"><Back /> Your bookings</Link>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3"><div className="label">Booking {b.code}</div><Pill s={b.status} /></div>
        <h1 className="display text-[clamp(30px,4.6vw,52px)] leading-[1.03]">{service.name}<br /><span className="text-ignition">{fmt.long(b.startsAt)}</span></h1>
      </div>
      <dl className="card p-6 grid gap-x-6 gap-y-2.5 sm:grid-cols-[150px_1fr] text-[15px]">
        <dt className="text-muted">Car</dt><dd>{vehicle.make} {vehicle.model}{vehicle.reg ? ` · ${vehicle.reg}` : ""}</dd>
        <dt className="text-muted">Extras</dt><dd>{b.addons.length ? b.addons.map((a) => a.name).join(", ") : "None"}</dd>
        <dt className="text-muted">Detailer</dt><dd>{detailer?.name ?? "We’ll confirm"}</dd>
        <dt className="text-muted">Where</dt><dd>{b.address}, {b.postcode}{b.parkingNotes ? ` · ${b.parkingNotes}` : ""}</dd>
        <dt className="text-muted">Total</dt><dd>{price(b.priceTotal)}</dd>
        <dt className="text-muted">Deposit</dt><dd>{price(b.depositAmount)} {b.depositPaid ? "paid" : "not paid"}</dd>
        <dt className="text-muted">Balance</dt><dd>{b.balancePaid ? "Paid" : `${price(b.priceTotal - b.depositAmount)} on the day`}</dd>
      </dl>
      <div className="flex flex-wrap gap-3">
        <Link href={`/track/${b.code}`} className="btn btn-outline">Tracking page</Link>
        {b.status === "completed" && <Link href={`/account/receipt/${b.code}`} className="btn btn-outline">Receipt</Link>}
        <Link href={`/book?again=${b.code}`} className="btn btn-outline">Book the same again</Link>
      </div>
      {rule.changeable ? (
        <ManageBooking outOfHours={isOutOfHours(b.startsAt)} code={b.code} canMove={rule.canMove} free={rule.free} deposit={price(b.depositAmount)} serviceId={b.serviceId} addonIds={b.addons.map((a) => a.id)}
          detailerId={b.detailerId} detailers={detailers.map((d) => ({ id: d.id, name: d.name }))} today={londonDateStr()} />
      ) : ["confirmed", "on_the_way", "arrived", "in_progress"].includes(b.status) ? (
        <p className="card p-5 text-chrome">It’s too close to your slot to change this online. <a href={whatsappLink(`Hi, it's about booking ${b.code}`)} className="underline">Message us</a> and we’ll help.</p>
      ) : null}
    </div>
  );
}
