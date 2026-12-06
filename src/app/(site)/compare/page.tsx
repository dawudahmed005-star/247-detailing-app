import { PriceNote } from "@/components/PriceNote";
import { CarSizeGuide } from "@/components/CarSizeGuide";
import { SizeChecker } from "@/components/SizeFinder";
import { regLookupEnabled } from "@/lib/regLookup";
import Link from "next/link";
import type { Metadata } from "next";
import { getCatalog } from "@/lib/catalog";
import { allowedOutOfHours, durationLabel, price, priceFor, CONGESTION_CHARGE, FREE_MILES, PER_MILE } from "@/lib/pricing";
import { ReadMore } from "@/components/PackageDetails";
import { Arrow } from "@/components/icons";
import { FinalCta } from "@/components/home/Sections";

export const metadata: Metadata = {
  title: "Prices: mobile valeting and detailing packages",
  description: "Exterior, interior, mini, full and deep clean valets, plus enhancement, paint correction and ceramic coating, priced by car type. Extras, hours and travel explained.",
  alternates: { canonical: "/compare" },
};
export const dynamic = "force-dynamic";

const COLS: [string, string, string][] = [
  ["small", "Small car", "Fiat 500, Polo, Yaris, Mini"],
  ["medium", "Medium car", "Golf, 3 Series, Model 3, Qashqai"],
  ["large", "Large car", "5 Series, Touring, Macan, X3"],
  ["xl", "Extra large", "Range Rover, X5, Q7, Transporter"],
];

export default async function Compare() {
  const { services, addons } = await getCatalog();
  const groups: [string, typeof services][] = [["Valeting", services.filter((s) => s.category !== "detail")], ["Detailing and protection", services.filter((s) => s.category === "detail")]];
  return (
    <>
      <section className="wrap py-[clamp(40px,7vw,96px)] flex flex-col gap-4">
        <div className="label">Prices</div>
        <h1 className="display text-[clamp(38px,6vw,76px)] leading-[0.98]">Clear prices,<br /><span className="text-ignition">by car type.</span></h1>
        <p className="text-lg text-chrome max-w-2xl">Find your car size across the top. First-time customers pay a 20 deposit to secure their booking; returning customers pay nothing up front. Not sure which package? <Link href="/blog/how-to-choose-a-detailing-package" className="text-ignition">Read our quick guide</Link> or <Link href="/quote" className="text-ignition">send us photos</Link>.</p>
      </section>

      {groups.map(([title, list]) => list.length > 0 && (
        <section key={title} className="wrap pb-[clamp(40px,6vw,72px)] flex flex-col gap-4">
          <h2 className="display text-[clamp(26px,3.4vw,40px)]">{title}</h2>
          <div className="hidden md:block card overflow-hidden">
            <table className="w-full text-left">
              <thead><tr className="border-b border-line">
                <th className="p-4 font-medium text-muted text-sm w-[34%]">Package</th>
                {COLS.map(([id, l, ex]) => <th key={id} className="p-4 align-bottom"><div className="text-sm font-semibold">{l}</div><div className="text-xs text-muted font-normal">{ex}</div></th>)}
              </tr></thead>
              <tbody>
                {list.map((s) => (
                  <tr key={s.id} className="border-b border-line last:border-0 align-top">
                    <td className="p-4">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2 flex-wrap"><b className="text-lg">{s.name}</b>{s.featured && <span className="font-mono text-[10px] tracking-widest bg-ignition text-ink px-1.5 py-0.5 rounded-sm">MOST BOOKED</span>}</div>
                        <span className="text-sm text-muted">{s.summary}</span>
                        <span className="font-mono text-[11px] text-muted uppercase tracking-wider">{durationLabel(s.durationMins)}{!allowedOutOfHours(s, s.durationMins) && " · Daytime only"}</span>
                        <ReadMore details={s.details} />
                      </div>
                    </td>
                    {COLS.map(([id]) => <td key={id} className="p-4"><span className="display text-2xl text-ignition">{price(priceFor(s, id))}</span>{s.category === "detail" && <span className="block text-[11px] text-muted">from</span>}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="md:hidden flex flex-col gap-3">
            {list.map((s) => (
              <div key={s.id} className={`card p-5 flex flex-col gap-3 ${s.featured ? "!border-ignition" : ""}`}>
                <div className="flex flex-col gap-1">
                  <b className="text-lg">{s.name}</b>
                  <span className="text-sm text-muted">{s.summary}</span>
                  <span className="font-mono text-[11px] text-muted uppercase tracking-wider">{durationLabel(s.durationMins)}{!allowedOutOfHours(s, s.durationMins) && " · Daytime only"}</span>
                </div>
                <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 text-sm border-t border-line pt-3">
                  {COLS.map(([id, l]) => <div key={id} className="contents"><dt className="text-chrome">{l}</dt><dd className="font-mono text-right">{s.category === "detail" ? "from " : ""}{price(priceFor(s, id))}</dd></div>)}
                </dl>
                <ReadMore details={s.details} />
                <Link href={`/book?service=${s.slug}`} className="btn btn-outline !min-h-[46px]">Book {s.name} <Arrow /></Link>
              </div>
            ))}
          </div>
        </section>
      ))}

      <section id="sizes" className="wrap pb-[clamp(40px,6vw,72px)] flex flex-col gap-5">
          <h2 className="display text-[clamp(26px,3.4vw,40px)]">Which size is my car?</h2>
          <p className="text-sm text-muted max-w-[60ch]">Find your car below. Not listed or not sure? Pick the closest size, or message us a photo and we’ll tell you.</p>
          <SizeChecker regEnabled={regLookupEnabled()} />
          <CarSizeGuide />
        </section>

      {addons.length > 0 && (
        <section className="wrap pb-[clamp(40px,6vw,72px)] flex flex-col gap-5">
          <h2 className="display text-[clamp(26px,3.4vw,40px)]">Extras</h2>
          <p className="text-chrome -mt-2">Add any of these when you book. They pop up after you choose your package.</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {addons.map((a) => (
              <div key={a.id} className="card p-5 flex justify-between gap-4"><div className="flex flex-col gap-1"><b>{a.name}</b>{a.description && <span className="text-sm text-muted">{a.description}</span>}</div><b className="text-ignition whitespace-nowrap font-mono">+{price(a.price)}</b></div>
            ))}
          </div>
        </section>
      )}

      <section className="wrap pb-6"><PriceNote className="max-w-3xl" /></section>
      <section className="wrap pb-[clamp(56px,7vw,96px)] grid gap-4 md:grid-cols-3">
        <div className="card p-6 flex flex-col gap-2"><b className="text-lg">Hours</b><p className="text-sm text-chrome">Standard hours 7am to 7pm, every day. From 7pm to 7am we offer Exterior, Interior and Mini Valets as out-of-hours call-outs: message us on WhatsApp, as prices vary. Everything else is daytime only.</p></div>
        <div className="card p-6 flex flex-col gap-2"><b className="text-lg">Travel</b><p className="text-sm text-chrome">Based in Colindale, NW9. No travel charge within {FREE_MILES} miles. Beyond that, {price(PER_MILE)} per mile. <Link href="/areas#zone" className="text-ignition">Check your postcode</Link></p></div>
        <div className="card p-6 flex flex-col gap-2"><b className="text-lg">Congestion Charge</b><p className="text-sm text-chrome">In central London, the Congestion Charge ({price(CONGESTION_CHARGE)}) is added for jobs during charging hours: 7am to 6pm on weekdays, 12pm to 6pm at weekends.</p></div>
      </section>
      <FinalCta />
    </>
  );
}
