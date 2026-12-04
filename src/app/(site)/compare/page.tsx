import Link from "next/link";
import type { Metadata } from "next";
import { getCatalog } from "@/lib/catalog";
import { gbp, durationLabel } from "@/lib/pricing";
import { Arrow } from "@/components/icons";
import { FinalCta } from "@/components/home/Sections";

export const metadata: Metadata = {
  title: "Compare detailing packages and prices",
  description: "Maintenance, Full Detail, Enhancement, Paint Correction and Ceramic Coating side by side: what’s included, how long it takes and prices by car size.",
  alternates: { canonical: "/compare" },
};
export const dynamic = "force-dynamic";

const BEST_FOR: Record<string, string> = {
  maintenance: "Cars already in good shape",
  "full-detail": "A deep clean a few times a year",
  enhancement: "Dull paint and light swirls",
  "paint-correction": "Obvious swirls and light scratches",
  "ceramic-coating": "New cars and long-term protection",
};

export default async function Compare() {
  const { services, addons } = await getCatalog();
  return (
    <>
      <section className="wrap py-[clamp(40px,7vw,96px)] flex flex-col gap-4">
        <div className="label">Compare packages</div>
        <h1 className="display text-[clamp(38px,6vw,76px)] leading-[0.98]">Which detail<br /><span className="text-ignition">does your car need?</span></h1>
        <p className="text-lg text-chrome max-w-2xl">Every package side by side. All prices are the same at any hour, day or night. Not sure? <Link href="/blog/how-to-choose-a-detailing-package" className="text-ignition">Read our quick guide</Link> or <Link href="/quote" className="text-ignition">send us photos</Link>.</p>
      </section>
      <section className="wrap pb-[clamp(56px,7vw,96px)]">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {services.map((s) => (
            <div key={s.id} className={`card p-6 flex flex-col gap-4 ${s.featured ? "!border-ignition" : ""}`}>
              <div className="flex flex-col gap-1">
                {s.featured && <span className="label">Most booked</span>}
                <b className="text-xl">{s.name}</b>
                <span className="text-sm text-muted">{s.summary}</span>
              </div>
              <div className="text-sm"><span className="text-muted">Best for</span><br /><b>{BEST_FOR[s.slug] ?? s.summary}</b></div>
              <ul className="flex flex-col gap-1.5 text-[15px] text-chrome">{s.includes.split("\n").map((i) => <li key={i} className="flex gap-2"><span className="text-ignition">✓</span>{i}</li>)}</ul>
              <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-[15px] border-t border-line pt-3 mt-auto">
                <dt className="text-muted">Coupé / saloon</dt><dd className="font-semibold">{gbp(s.priceStandard)}</dd>
                <dt className="text-muted">SUV / estate</dt><dd className="font-semibold">{gbp(s.priceSuv)}</dd>
                <dt className="text-muted">Supercar</dt><dd className="font-semibold">{gbp(s.priceSupercar)}</dd>
                <dt className="text-muted">Time on site</dt><dd className="font-semibold">{durationLabel(s.durationMins)}</dd>
              </dl>
              <Link href={`/book?service=${s.slug}`} className="btn btn-primary !min-h-[46px] !px-4" aria-label={`Book ${s.name}`}>Book now <Arrow /></Link>
            </div>
          ))}
        </div>
      </section>
      {addons.length > 0 && (
        <section className="wrap pb-[clamp(56px,7vw,96px)] flex flex-col gap-5">
          <h2 className="display text-[clamp(26px,3.4vw,40px)]">Add-ons</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {addons.map((a) => (
              <div key={a.id} className="card p-5 flex justify-between gap-4"><div className="flex flex-col gap-1"><b>{a.name}</b>{a.description && <span className="text-sm text-muted">{a.description}</span>}</div><b className="text-ignition whitespace-nowrap">+{gbp(a.price)}</b></div>
            ))}
          </div>
        </section>
      )}
      <FinalCta />
    </>
  );
}
