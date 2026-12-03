import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AREAS } from "@/lib/areas";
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
      <AreasSection highlight={a.slug} />
      <FaqSection />
      <FinalCta />
    </>
  );
}
