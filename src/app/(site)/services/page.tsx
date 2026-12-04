import Link from "next/link";
import type { Metadata } from "next";
import { SEO_SERVICES, SERVICE_GROUPS } from "@/lib/seoServices";
import { FinalCta, Hero } from "@/components/home/Sections";

export const metadata: Metadata = {
  title: "Car detailing and valeting services in London",
  description: "Every 247 Detailing service: mobile valeting, car washes, full details, machine polishing, paint correction, ceramic coating and extras. Open 24/7 across London.",
  alternates: { canonical: "/services" },
};

const groupId = (g: string) => g.toLowerCase().replace(/[^a-z]+/g, "-");

export default function ServicesIndex() {
  return (
    <>
      <Hero kicker="Services · London · Open 24/7" title="Everything your car needs." accent="At your door." intro="From a weekly hand wash to paint correction and ceramic coating, all done at your home, office or car park, day or night." secondaryHref="/#services" secondaryLabel="See prices" />
      <section className="wrap pb-[clamp(56px,7vw,96px)] flex flex-col gap-14">
        {SERVICE_GROUPS.map((g) => (
          <div key={g} id={groupId(g)} className="flex flex-col gap-5 scroll-mt-28">
            <h2 className="display text-[clamp(26px,3.4vw,40px)]">{g}</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {SEO_SERVICES.filter((s) => s.group === g).map((s) => (
                <Link key={s.slug} href={`/services/${s.slug}`} className="card p-6 hover:border-ignition transition-colors flex flex-col gap-2">
                  <b className="text-lg">{s.name}</b>
                  <span className="text-[15px] text-muted">{s.intro}</span>
                  <span className="text-ignition text-sm font-semibold mt-1">Learn more →</span>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>
      <FinalCta />
    </>
  );
}
