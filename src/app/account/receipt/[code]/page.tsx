import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireCustomer } from "@/lib/session";
import { ownBooking } from "@/lib/account";
import { getDb, schema } from "@/lib/db";
import { eq } from "drizzle-orm";
import { SIZES, gbp } from "@/lib/pricing";
import { fmt } from "@/lib/time";
import { site } from "@/lib/site";
import { Logo } from "@/components/Logo";
import { PrintButton } from "@/components/account/PrintButton";

export const metadata: Metadata = { title: "Receipt", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Receipt({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const id = await requireCustomer();
  const row = await ownBooking(id, code);
  if (!row || row.b.status !== "completed") notFound();
  const { b, service, detailer, vehicle } = row;
  const db = await getDb();
  const [c] = await db.select().from(schema.customers).where(eq(schema.customers.id, id));
  const lines: [string, number][] = [[`${service.name} (${SIZES.find((s) => s.id === vehicle.size)?.short ?? ""})`, b.priceTotal - b.addons.reduce((s, a) => s + a.price, 0)], ...b.addons.map((a) => [a.name, a.price] as [string, number])];
  const paid = b.depositAmount + (b.balancePaid ? b.priceTotal - b.depositAmount : 0);
  return (
    <div className="min-h-screen bg-[#f6f6f4] text-ink py-10 px-4 print:bg-white print:py-0">
      <div className="max-w-2xl mx-auto flex justify-between gap-3 mb-5 print:hidden">
        <Link href="/account" className="btn btn-outline !text-ink !border-[#c9c9c3]">← Your bookings</Link>
        <PrintButton />
      </div>
      <article className="max-w-2xl mx-auto bg-white border border-[#e2e2dd] rounded-md p-[clamp(24px,5vw,48px)] flex flex-col gap-8 print:border-0">
        <header className="flex flex-wrap justify-between items-start gap-6">
          <div className="bg-ink rounded px-4 py-3"><Logo width={110} title="247 Detailing" /></div>
          <div className="text-right text-sm text-[#55575d]"><div className="text-2xl font-semibold text-ink">Receipt</div><div className="font-mono">{b.code}</div><div>{fmt.date(b.completedAt ?? b.startsAt)}</div></div>
        </header>
        <div className="grid gap-6 sm:grid-cols-2 text-[15px]">
          <div><div className="text-xs font-semibold text-[#6b6e74] mb-1">Billed to</div>{c.name}<br />{c.email}<br />{c.phone}</div>
          <div><div className="text-xs font-semibold text-[#6b6e74] mb-1">Service</div>{fmt.long(b.startsAt)}<br />{vehicle.make} {vehicle.model}{vehicle.reg ? ` · ${vehicle.reg}` : ""}<br />{b.address}, {b.postcode}{detailer ? <><br />Detailer: {detailer.name}</> : null}</div>
        </div>
        <table className="w-full text-[15px]">
          <thead><tr className="border-b border-[#e2e2dd] text-left text-xs text-[#6b6e74]"><th className="py-2 font-semibold">Item</th><th className="py-2 font-semibold text-right">Amount</th></tr></thead>
          <tbody>
            {lines.map(([n, p]) => <tr key={n} className="border-b border-[#efefeb]"><td className="py-2.5">{n}</td><td className="py-2.5 text-right">{gbp(p)}</td></tr>)}
            <tr><td className="pt-4 font-semibold">Total</td><td className="pt-4 text-right font-semibold">{gbp(b.priceTotal)}</td></tr>
            <tr><td className="py-1 text-[#55575d]">Deposit paid online</td><td className="py-1 text-right text-[#55575d]">{gbp(b.depositAmount)}</td></tr>
            <tr><td className="py-1 text-[#55575d]">Balance {b.balancePaid ? "paid on the day" : "still due"}</td><td className="py-1 text-right text-[#55575d]">{gbp(b.priceTotal - b.depositAmount)}</td></tr>
            <tr><td className="pt-3 font-semibold">{paid >= b.priceTotal ? "Paid in full" : "Amount due"}</td><td className="pt-3 text-right font-semibold">{gbp(paid >= b.priceTotal ? paid : b.priceTotal - paid)}</td></tr>
          </tbody>
        </table>
        {b.completionNotes && <div className="text-[15px]"><div className="text-xs font-semibold text-[#6b6e74] mb-1">Notes from your detailer</div>{b.completionNotes}</div>}
        <footer className="text-xs text-[#6b6e74] border-t border-[#efefeb] pt-4">247 Detailing · Hayes, West London{site.email ? ` · ${site.email}` : ""}{site.phone ? ` · ${site.phone}` : ""}</footer>
      </article>
    </div>
  );
}
