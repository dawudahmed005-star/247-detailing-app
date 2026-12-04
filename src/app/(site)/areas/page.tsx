import Link from "next/link";
import type { Metadata } from "next";
import { AREAS } from "@/lib/areas";
import { FinalCta } from "@/components/home/Sections";

export const metadata: Metadata = {
  title: "Areas we cover in London",
  description: "247 Detailing comes to you across central and West London, from Mayfair, Belgravia and Chelsea to Hayes, Ealing and Richmond. Open 24/7.",
  alternates: { canonical: "/areas" },
};

export default function Areas() {
  return (
    <>
      <section className="wrap py-[clamp(40px,7vw,96px)] flex flex-col gap-4">
        <div className="label">Areas</div>
        <h1 className="display text-[clamp(38px,6vw,76px)] leading-[0.98]">We come to you.<br /><span className="text-ignition">Across London.</span></h1>
        <p className="text-lg text-chrome max-w-2xl">Based in Hayes, West London, we cover central and West London and beyond. Don’t see your area? Enter your postcode when you book, or send us a message.</p>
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
