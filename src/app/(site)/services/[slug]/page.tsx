import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { seoService } from "@/lib/seoServices";
import { AREAS } from "@/lib/areas";
import { getCatalog } from "@/lib/catalog";
import { Fragment } from "react";
import { price, fromPrice, durationLabel, priceFor, VEHICLE_TYPES } from "@/lib/pricing";
import { ReadMore } from "@/components/PackageDetails";
import { site } from "@/lib/site";
import { Arrow } from "@/components/icons";
import { FinalCta, Hero, HowItWorks, TrackingSection } from "@/components/home/Sections";
import { POSTS } from "@/lib/blog";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = seoService(slug);
  if (!s) return {};
  return { title: s.title, description: s.description, alternates: { canonical: `/services/${s.slug}` }, openGraph: { title: s.title, description: s.description, url: `${site.url}/services/${s.slug}` } };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = seoService(slug);
  if (!s) notFound();
  const { services, addons } = await getCatalog();
  const pkg = s.service ? services.find((x) => x.slug === s.service) : undefined;
  const addon = s.addon ? addons.find((a) => a.name === s.addon) : undefined;
  const bookHref = s.quoteOnly ? "/quote" : pkg ? `/book?service=${pkg.slug}` : "/book";
  const from = addon ? addon.price : pkg ? fromPrice(pkg) : null;
  const related = s.related.map(seoService).filter(Boolean) as NonNullable<ReturnType<typeof seoService>>[];

  const ld = [
    {
      "@context": "https://schema.org", "@type": "Service", name: s.name, serviceType: s.name, description: s.description,
      provider: { "@type": "AutoWash", name: "247 Detailing", url: site.url, openingHours: "Mo-Su 00:00-23:59" },
      areaServed: { "@type": "City", name: "London" },
      ...(from !== null && !s.quoteOnly ? { offers: { "@type": "Offer", priceCurrency: "GBP", price: (from / 100).toFixed(2), url: `${site.url}${bookHref}` } } : {}),
    },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: s.faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site.url },
      { "@type": "ListItem", position: 2, name: "Services", item: `${site.url}/services` },
      { "@type": "ListItem", position: 3, name: s.name, item: `${site.url}/services/${s.slug}` },
    ] },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <nav aria-label="Breadcrumb" className="wrap pt-6 text-sm text-muted flex gap-2 flex-wrap"><Link href="/" className="hover:text-bone">Home</Link><span>/</span><Link href="/services" className="hover:text-bone">Services</Link><span>/</span><span className="text-chrome">{s.name}</span></nav>
      <Hero kicker={s.kicker} title={s.h1} accent={s.accent} intro={s.intro} bookHref={bookHref} bookLabel={s.quoteOnly ? "Get a quote" : `Book ${pkg?.name ?? "now"}`} secondaryHref="/services" secondaryLabel="All services" />

      <section className="bg-panel border-y border-graphite">
        <div className="wrap py-[clamp(56px,7vw,96px)] grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div className="flex flex-col gap-5 min-w-0">
            <div className="label">{s.name} in London</div>
            <h2 className="display text-[clamp(28px,3.6vw,44px)] leading-[1.05]">What you get</h2>
            {s.body.map((p) => <p key={p.slice(0, 24)} className="text-chrome text-[17px] leading-relaxed max-w-[640px]">{p}</p>)}
            <div className="grid gap-8 sm:grid-cols-2 mt-2">
              <div><h3 className="font-semibold mb-3">Included</h3><ul className="flex flex-col gap-2">{s.includes.map((i) => <li key={i} className="flex gap-2.5 text-chrome"><span className="text-ignition">✓</span>{i}</li>)}</ul></div>
              <div><h3 className="font-semibold mb-3">Good for</h3><ul className="flex flex-col gap-2">{s.goodFor.map((i) => <li key={i} className="flex gap-2.5 text-chrome"><span className="text-ignition">·</span>{i}</li>)}</ul></div>
            </div>
          </div>
          <aside className="card p-7 flex flex-col gap-4 self-start">
            <div className="label">Price</div>
            {s.quoteOnly ? (
              <p className="text-chrome">{s.quoteNote ?? "Priced to your fleet and schedule. Send us the details for a quote."}</p>
            ) : (
              <>
                <div><span className="text-muted text-sm">{addon ? "Extra, added to any package" : "From"}</span><div className="display text-5xl leading-none mt-1">{from !== null ? price(from) : "—"}</div></div>
                {addon && pkg && <p className="text-sm text-muted">For example with a {pkg.name}, from {price(fromPrice(pkg))}.</p>}
                {!addon && pkg && (
                  <>
                    <p className="text-sm text-muted">{pkg.name} · {durationLabel(pkg.durationMins)}. Price by car type:</p>
                    <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-sm">
                      {VEHICLE_TYPES.map((v) => [`${v.label} (${v.kinds.toLowerCase()})`, v.id]).map(([l, id]) => <Fragment key={id}><dt className="text-chrome">{l}</dt><dd className="font-mono text-right">{price(priceFor(pkg, id))}</dd></Fragment>)}
                    </dl>
                    <ReadMore details={pkg.details} label="Everything included" />
                  </>
                )}
              </>
            )}
            <ul className="text-sm text-chrome flex flex-col gap-1.5"><li>Standard hours 7am to 7pm, every day</li><li>Prices are a guide: any change is agreed with you first</li><li>Spotless purified water and top products</li><li>Pay on the day (20 deposit on first bookings only)</li></ul>
            <Link href={bookHref} className="btn btn-primary">{s.quoteOnly ? "Get a quote" : "Book online"} <Arrow /></Link>
          </aside>
        </div>
      </section>

      <HowItWorks />

      <section className="wrap py-[clamp(56px,7vw,96px)] grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <div className="flex flex-col gap-4"><div className="label">FAQ</div><h2 className="display text-[clamp(28px,3.6vw,44px)] leading-[1.05]">{s.name}: your questions</h2></div>
        <div>{s.faqs.map(([q, a]) => (
          <details key={q} className="border-b border-line py-5 group"><summary className="cursor-pointer list-none flex justify-between gap-4 text-lg font-semibold">{q}<span className="text-ignition text-2xl leading-none group-open:rotate-45 transition-transform">+</span></summary><p className="mt-3 text-muted max-w-[640px]">{a}</p></details>
        ))}</div>
      </section>

      <TrackingSection />

      <section className="wrap pb-[clamp(56px,7vw,96px)] flex flex-col gap-10">
        <div className="flex flex-col gap-5">
          <h2 className="display text-[clamp(24px,3vw,36px)]">Related services</h2>
          <div className="grid gap-3 sm:grid-cols-3">{related.map((r) => (
            <Link key={r.slug} href={`/services/${r.slug}`} className="card p-5 hover:border-ignition transition-colors flex flex-col gap-1.5"><b>{r.name}</b><span className="text-sm text-muted">{r.description.split(".")[0]}.</span></Link>
          ))}</div>
        </div>
        {POSTS.some((p) => p.service === s.slug) && (
          <div className="flex flex-col gap-5">
            <h2 className="display text-[clamp(24px,3vw,36px)]">Guides</h2>
            <div className="grid gap-3 sm:grid-cols-3">{POSTS.filter((p) => p.service === s.slug).slice(0, 3).map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="card p-5 hover:border-ignition transition-colors flex flex-col gap-1.5"><b>{p.title}</b><span className="text-sm text-muted">{p.minutes} min read</span></Link>
            ))}</div>
          </div>
        )}
        <div className="flex flex-col gap-4">
          <h2 className="display text-[clamp(24px,3vw,36px)]">{s.name} near you</h2>
          <div className="flex flex-wrap gap-2.5">{AREAS.map((a) => <Link key={a.slug} href={`/areas/${a.slug}`} className="px-4 py-2 rounded-full border border-line-2 text-[15px] hover:border-bone">{a.name}</Link>)}</div>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
