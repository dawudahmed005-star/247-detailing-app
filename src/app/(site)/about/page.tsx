import Link from "next/link";
import type { Metadata } from "next";
import { FinalCta, HowItWorks } from "@/components/home/Sections";

export const metadata: Metadata = {
  title: "About us: 24/7 mobile car detailing in London",
  description: "247 Detailing is a mobile car detailing business based in Hayes, West London, open 24/7 and focused on sports, performance and luxury cars.",
  alternates: { canonical: "/about" },
};

const VALUES: [string, string][] = [
  ["Open 24/7, same price", "Early mornings, late evenings and the middle of the night cost exactly the same as midday. Your car is ready when you are."],
  ["We come to you", "Home, office, hotel or underground car park. We bring our own water and power and capture our run-off."],
  ["Made for cars that matter", "Sports, performance and luxury cars get the methods they deserve: two-bucket washing, pH-neutral products and paint-safe tools."],
  ["You can see what’s happening", "A text when we set off, a live map on the way, and photos and a receipt in your account when we’re done."],
];

export default function About() {
  return (
    <>
      <section className="wrap py-[clamp(40px,7vw,96px)] grid gap-10 lg:grid-cols-[1.1fr_0.9fr] items-end">
        <div className="flex flex-col gap-4">
          <div className="label">About us</div>
          <h1 className="display text-[clamp(38px,6vw,76px)] leading-[0.98]">Showroom finish.<br /><span className="text-ignition">Any hour.</span></h1>
        </div>
        <p className="text-lg text-chrome">247 Detailing is a mobile detailing business based in Hayes, West London. We look after sports, performance and luxury cars across central and West London, from Mayfair mews to Hayes driveways, and we’re open every hour of every day.</p>
      </section>
      <section className="wrap pb-[clamp(56px,7vw,96px)] grid gap-4 sm:grid-cols-2">
        {VALUES.map(([h, p]) => (
          <div key={h} className="card p-7 flex flex-col gap-2"><b className="text-xl">{h}</b><p className="text-muted">{p}</p></div>
        ))}
      </section>
      <section className="wrap pb-[clamp(56px,7vw,96px)] max-w-3xl flex flex-col gap-4">
        <h2 className="display text-[clamp(26px,3.4vw,40px)]">Why 24/7?</h2>
        <p className="text-[17px] leading-relaxed text-chrome">Most detailers work nine to five, which is exactly when most people need their car. We started 247 Detailing to fix that. Book a slot at 6am before a meeting, at 10pm after dinner, or overnight so the car is spotless when you wake up. In central London, evening and night slots also avoid Congestion Charge hours.</p>
        <p className="text-[17px] leading-relaxed text-chrome">Every booking is tracked from start to finish in our own system, so you always know who is coming, when they’ll arrive and what was done.</p>
        <div className="flex flex-wrap gap-3 pt-2"><Link href="/services" className="btn btn-outline">Our services</Link><Link href="/contact" className="btn btn-outline">Contact us</Link></div>
      </section>
      <HowItWorks />
      <FinalCta />
    </>
  );
}
