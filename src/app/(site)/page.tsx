import { AreasSection, DetailersSection, FaqSection, FinalCta, Hero, HowItWorks, JsonLd, MakesStrip, MembershipsSection, Points, ServicesSection, TrackingSection, TrustSection } from "@/components/home/Sections";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      <JsonLd />
      <Hero kicker="Mobile valeting and detailing · Colindale, NW9 and across London · Open 24/7" title="Showroom finish." accent="Any hour." intro="We come to you at home or at work with our own water and power, rinse with spotless purified water and use only the best products. Standard hours 7am to 7pm, with out-of-hours call-outs any time." />
      <MakesStrip />
      <Points />
      <ServicesSection />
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
