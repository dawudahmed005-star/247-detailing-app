import { AreasSection, DetailersSection, FaqSection, FinalCta, Hero, HowItWorks, JsonLd, MakesStrip, MembershipsSection, Points, ServicesSection, TrackingSection, TrustSection } from "@/components/home/Sections";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      <JsonLd />
      <Hero kicker="Mobile car detailing · Mayfair and across London · Open 24/7" title="Showroom finish." accent="Any hour." intro="Specialist detailing for sports and high-end cars. We come to you at home, the office or an underground car park, with our own water and power. Early morning, late night, weekends." />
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
