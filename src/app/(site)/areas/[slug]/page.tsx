import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { AREAS } from "@/lib/areas";
import { SEO_SERVICES } from "@/lib/seoServices";
import { AreasSection, FaqSection, FinalCta, Hero, HowItWorks, MakesStrip, Points, ServicesSection, TrackingSection } from "@/components/home/Sections";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = AREAS.find((x) => x.slug === slug);
  if (!a) return {};
  return { title: `Mobile car detailing in ${a.name}`, description: `Mobile detailing for sports and high-end cars in ${a.name} (${a.postcodes}). Book online any hour, choose your detailer and track them to your door.` };
}

export default async function AreaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = AREAS.find((x) => x.slug === slug);
  if (!a) notFound();
  return (
    <>
      <Hero kicker={`Mobile car detailing · ${a.name} · ${a.postcodes}`} title={`Detailing in ${a.name}.`} accent="Any hour." intro={`We come to your car in ${a.name}. ${a.note} Our own water and power, no run-off, and slots around the clock.`} />
      <MakesStrip />
      <Points />
      <ServicesSection />
      <HowItWorks />
      <TrackingSection />
      <section className="wrap pb-[clamp(48px,6vw,80px)] flex flex-col gap-5">
        <h2 className="display text-[clamp(24px,3vw,36px)]">Our services in {a.name}</h2>
        <div className="flex flex-wrap gap-2.5">{SEO_SERVICES.map((s) => <Link key={s.slug} href={`/services/${s.slug}`} className="px-4 py-2 rounded-full border border-line-2 text-[15px] hover:border-bone">{s.name}</Link>)}</div>
      </section>
      <AreasSection highlight={a.slug} />
      <FaqSection />
      <FinalCta />
    </>
  );
}
