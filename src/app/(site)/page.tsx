import { GoldStrip, BeforeAfter, Gallery } from "@/components/home/Work";
import { AreasSection, DetailersSection, FaqSection, FinalCta, Hero, HowItWorks, JsonLd, MakesStrip, MembershipsSection, ServicesSection, TrackingSection, TrustSection } from "@/components/home/Sections";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      <JsonLd />
      <Hero kicker="Mobile valeting and detailing · Colindale, NW9 and across London · Open 24/7" title="Showroom shine." accent="On your driveway." image="f8" intro="Hand valets, machine polishing and ceramic coating at your home or work. We bring spotless purified water, our own power and only the best products. Standard hours 7am to 7pm, with call-outs any time." />
      <GoldStrip />
      <MakesStrip />
      <ServicesSection />
      <BeforeAfter />
      <Gallery />
      <HowItWorks />
      <TrackingSection />
      <DetailersSection />
      <MembershipsSection />
      <AreasSection />
      <TrustSection />
      <FaqSection />
      <FinalCta />
    </>
  );
}
