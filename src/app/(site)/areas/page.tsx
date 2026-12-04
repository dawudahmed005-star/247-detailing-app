import Link from "next/link";
import type { Metadata } from "next";
import { AREAS } from "@/lib/areas";
import { getCatalog } from "@/lib/catalog";
import { ZoneMap } from "@/components/ZoneMap";
import { FinalCta } from "@/components/home/Sections";

export const metadata: Metadata = {
  title: "Areas we cover in London",
  description: "Mobile car valeting from Colindale, NW9 across North West London and beyond: Hendon, Mill Hill, Edgware, Harrow, Wembley, Finchley and central London. Check your postcode on our zone map.",
  alternates: { canonical: "/areas" },
};

export const dynamic = "force-dynamic";

export default async function Areas() {
  const { services } = await getCatalog();
  return (
    <>
      <section className="wrap py-[clamp(40px,7vw,96px)] flex flex-col gap-4">
        <div className="label">Areas</div>
        <h1 className="display text-[clamp(38px,6vw,76px)] leading-[0.98]">We come to you.<br /><span className="text-ignition">From NW9 and beyond.</span></h1>
        <p className="text-lg text-chrome max-w-2xl">Based in Colindale, NW9. There’s no travel charge within 20 miles. Further out, we still come for a small charge per mile. Check your postcode below to see your price.</p>
      </section>
      <section id="zone" className="wrap pb-[clamp(40px,6vw,72px)] scroll-mt-24">
        <ZoneMap services={services} />
      </section>
      <section className="wrap pb-[clamp(56px,7vw,96px)] grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {AREAS.map((a) => (
          <Link key={a.slug} href={`/areas/${a.slug}`} className="card p-6 hover:border-ignition transition-colors flex flex-col gap-1.5">
            <b className="text-lg">{a.name}</b>
            <span className="text-xs font-mono text-chrome tracking-wider">{a.postcodes}</span>
            <span className="text-[15px] text-muted">{a.note}</span>
          </Link>
        ))}
      </section>
      <FinalCta />
    </>
  );
}
