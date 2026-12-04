import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { POSTS, post } from "@/lib/blog";
import { seoService } from "@/lib/seoServices";
import { site } from "@/lib/site";
import { Arrow } from "@/components/icons";
import { FinalCta } from "@/components/home/Sections";

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = post((await params).slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.description,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: { type: "article", title: p.title, description: p.description, publishedTime: p.date },
  };
}

const fmt = (d: string) => new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const p = post((await params).slug);
  if (!p) notFound();
  const svc = seoService(p.service);
  const related = p.related.map(post).filter(Boolean) as NonNullable<ReturnType<typeof post>>[];
  const ld = [
    {
      "@context": "https://schema.org", "@type": "Article", headline: p.title, description: p.description,
      datePublished: p.date, dateModified: p.date, mainEntityOfPage: `${site.url}/blog/${p.slug}`,
      author: { "@type": "Organization", name: "247 Detailing", url: site.url },
      publisher: { "@type": "Organization", name: "247 Detailing", url: site.url },
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: site.url },
        { "@type": "ListItem", position: 2, name: "Guides", item: `${site.url}/blog` },
        { "@type": "ListItem", position: 3, name: p.title, item: `${site.url}/blog/${p.slug}` },
      ],
    },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <article className="wrap max-w-3xl py-[clamp(32px,6vw,80px)] flex flex-col gap-8">
        <nav aria-label="Breadcrumb" className="text-sm text-muted"><Link href="/" className="hover:text-bone">Home</Link> / <Link href="/blog" className="hover:text-bone">Guides</Link></nav>
        <header className="flex flex-col gap-4">
          <span className="label">{p.category} · {p.minutes} min read</span>
          <h1 className="display text-[clamp(34px,5vw,60px)] leading-[1.02]">{p.title}</h1>
          <p className="text-lg text-chrome">{p.intro}</p>
          <span className="text-sm text-dim">247 Detailing · {fmt(p.date)}</span>
        </header>
        {p.sections.map((s) => (
          <section key={s.h} className="flex flex-col gap-3">
            <h2 className="display text-[clamp(22px,2.8vw,32px)]">{s.h}</h2>
            {s.p?.map((t) => <p key={t} className="text-[17px] leading-relaxed text-chrome">{t}</p>)}
            {s.list && <ul className="flex flex-col gap-2 text-[17px] text-chrome">{s.list.map((t) => <li key={t} className="flex gap-3"><span className="text-ignition">—</span>{t}</li>)}</ul>}
          </section>
        ))}
        {svc && (
          <aside className="card p-[clamp(22px,4vw,36px)] flex flex-col gap-3 border-ignition/60">
            <span className="label">Done for you, any hour</span>
            <b className="text-2xl">{svc.name}</b>
            <p className="text-muted">{svc.description}</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href={svc.quoteOnly ? "/quote" : svc.service ? `/book?service=${svc.service}` : "/book"} className="btn btn-primary">{svc.quoteOnly ? "Get a quote" : "Book now"} <Arrow /></Link>
              <Link href={`/services/${svc.slug}`} className="btn btn-outline">About {svc.name.toLowerCase()}</Link>
            </div>
          </aside>
        )}
        {related.length > 0 && (
          <section className="flex flex-col gap-4 pt-4">
            <h2 className="display text-[clamp(22px,2.8vw,32px)]">Keep reading</h2>
            <div className="grid gap-3 sm:grid-cols-2">{related.map((r) => (
              <Link key={r.slug} href={`/blog/${r.slug}`} className="card p-5 hover:border-ignition transition-colors flex flex-col gap-1.5"><b>{r.title}</b><span className="text-sm text-muted">{r.minutes} min read</span></Link>
            ))}</div>
          </section>
        )}
      </article>
      <FinalCta />
    </>
  );
}
