import Link from "next/link";
import type { Metadata } from "next";
import { FinalCta, HowItWorks } from "@/components/home/Sections";

export const metadata: Metadata = {
  title: "About us: 24/7 mobile car detailing in London",
  description: "247 Detailing is a mobile car valeting and detailing business based in Colindale, NW9, covering North West London and beyond, with out-of-hours call-outs 24/7.",
  alternates: { canonical: "/about" },
};

const VALUES: [string, string][] = [
  ["Open 24/7", "Standard hours are 7am to 7pm, every day. Outside those hours we still come out for urgent jobs, as an out-of-hours call-out arranged on WhatsApp."],
  ["We come to you", "Home, office or car park. We bring our own water and power, and rinse with purified spotless water so the car dries without marks."],
  ["Only the best products", "3M, Meguiar’s, Koch-Chemie, Bilt Hamber and Autoglym, with two-bucket washing and paint-safe tools on every car."],
  ["You know what’s happening", "Your detailer messages you with how many minutes away they are, and your booking page shows each step until the job is done."],
];

export default function About() {
  return (
    <>
      <section className="wrap py-[clamp(40px,7vw,96px)] grid gap-10 lg:grid-cols-[1.1fr_0.9fr] items-end">
        <div className="flex flex-col gap-4">
          <div className="label">About us</div>
          <h1 className="display text-[clamp(38px,6vw,76px)] leading-[0.98]">Showroom shine.<br /><span className="text-ignition">On your driveway.</span></h1>
        </div>
        <p className="text-lg text-chrome">247 Detailing is a mobile valeting and detailing business based in Colindale, NW9. We look after everything from family hatchbacks to supercars across North West London and the surrounding areas, with standard hours of 7am to 7pm and out-of-hours call-outs 24/7.</p>
      </section>
      <section className="wrap pb-[clamp(56px,7vw,96px)] grid gap-4 sm:grid-cols-2">
        {VALUES.map(([h, p]) => (
          <div key={h} className="card p-7 flex flex-col gap-2"><b className="text-xl">{h}</b><p className="text-muted">{p}</p></div>
        ))}
      </section>
      <section className="wrap pb-[clamp(56px,7vw,96px)] max-w-3xl flex flex-col gap-4">
        <h2 className="display text-[clamp(26px,3.4vw,40px)]">Why 24/7?</h2>
        <p className="text-[17px] leading-relaxed text-chrome">Most of our work happens in standard hours, 7am to 7pm, every day of the week. But cars don’t always get dirty at convenient times: a wedding car the night before, a spill or sickness that can’t wait, a sale first thing in the morning. So we’re open 24/7 for out-of-hours call-outs: message us on WhatsApp and we’ll agree a time and price with you before we set off.</p>
        <p className="text-[17px] leading-relaxed text-chrome">Every booking is tracked from start to finish in our own system, and your detailer messages you with how many minutes away they are.</p>
        <div className="flex flex-wrap gap-3 pt-2"><Link href="/services" className="btn btn-outline">Our services</Link><Link href="/contact" className="btn btn-outline">Contact us</Link></div>
      </section>
      <HowItWorks />
      <FinalCta />
    </>
  );
}
