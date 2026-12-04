import Link from "next/link";
import type { Metadata } from "next";
import { POSTS } from "@/lib/blog";
import { FinalCta } from "@/components/home/Sections";

export const metadata: Metadata = {
  title: "Car care guides and detailing advice",
  description: "Straight answers on car washing, valeting, detailing, paint correction and ceramic coating from 247 Detailing, London’s 24/7 mobile detailers.",
  alternates: { canonical: "/blog" },
};

const fmt = (d: string) => new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export default function Blog() {
  const [first, ...rest] = POSTS;
  return (
    <>
      <section className="wrap py-[clamp(40px,7vw,96px)] flex flex-col gap-4">
        <div className="label">Guides</div>
        <h1 className="display text-[clamp(38px,6vw,76px)] leading-[0.98]">Car care, explained.<br /><span className="text-ignition">No jargon.</span></h1>
        <p className="text-lg text-chrome max-w-2xl">Honest answers to the questions we get asked most, from how often to valet your car to whether it needs paint correction or a ceramic coating.</p>
      </section>
      <section className="wrap pb-[clamp(56px,7vw,96px)] flex flex-col gap-4">
        <Link href={`/blog/${first.slug}`} className="card p-[clamp(24px,4vw,44px)] hover:border-ignition transition-colors flex flex-col gap-3">
          <span className="label">{first.category} · {first.minutes} min read</span>
          <b className="display text-[clamp(26px,3.6vw,44px)] leading-[1.05]">{first.title}</b>
          <span className="text-muted max-w-2xl">{first.description}</span>
          <span className="text-ignition font-semibold">Read the guide →</span>
        </Link>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className="card p-6 hover:border-ignition transition-colors flex flex-col gap-2.5">
              <span className="label !text-muted">{p.category} · {p.minutes} min</span>
              <b className="text-lg leading-snug">{p.title}</b>
              <span className="text-[15px] text-muted">{p.description}</span>
              <span className="text-xs text-dim mt-auto pt-2">{fmt(p.date)}</span>
            </Link>
          ))}
        </div>
      </section>
      <FinalCta />
    </>
  );
}
