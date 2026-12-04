import Link from "next/link";
import { Logo } from "./Logo";
import { Arrow, Chat, Phone, User } from "./icons";
import { site, whatsappLink } from "@/lib/site";
import { AREAS } from "@/lib/areas";
import { SEO_SERVICES } from "@/lib/seoServices";

const POPULAR = ["24-hour-car-detailing", "mobile-car-valeting", "full-valet", "car-detailing", "paint-correction", "ceramic-coating", "supercar-detailing", "interior-valet", "odour-removal", "fleet-and-commercial"];

export function PromoBar() {
  return (
    <div className="bg-ignition text-ink text-center px-5 py-2.5 text-sm font-semibold">
      Open 24/7: early mornings, evenings and nights cost the same. <Link href="/book" className="underline underline-offset-2">Book a slot</Link>
    </div>
  );
}

export function SiteHeader() {
  return (
    <header className="border-b border-graphite sticky top-0 z-40 bg-ink/95 backdrop-blur">
      <div className="wrap flex items-center justify-between gap-x-6 py-4">
        <Link href="/" className="flex items-center gap-3.5" aria-label="247 Detailing home">
          <Logo width={96} title={null} />
          <span className="hidden sm:inline text-[11px] font-semibold tracking-[0.5em] text-chrome">DETAILING</span>
        </Link>
        <nav aria-label="Main" className="hidden xl:flex gap-x-6 text-[15px] font-medium">
          <Link href="/services" className="hover:text-ignition">Services</Link>
          <Link href="/#memberships" className="hover:text-ignition">Memberships</Link>
          <Link href="/compare" className="hover:text-ignition">Prices</Link>
          <Link href="/areas" className="hover:text-ignition">Areas</Link>
          <Link href="/blog" className="hover:text-ignition">Guides</Link>
          <Link href="/about" className="hover:text-ignition">About</Link>
          <Link href="/account" className="hover:text-ignition">My bookings</Link>
        </nav>
        <div className="flex items-center gap-2">
          {site.phone && (
            <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="hidden sm:inline-flex btn btn-outline !min-h-[46px] !px-3.5" aria-label={`Call ${site.phone}`}><Phone /></a>
          )}
          <a href={whatsappLink("Hi 247 Detailing, I'd like to book a detail")} className="hidden sm:inline-flex btn btn-outline !min-h-[46px] !px-3.5" aria-label="Message us on WhatsApp"><Chat /></a>
          <Link href="/account" className="hidden sm:inline-flex xl:hidden btn btn-outline !min-h-[46px] !px-3.5" aria-label="My bookings"><User /></Link>
          <details className="xl:hidden">
            <summary className="list-none [&::-webkit-details-marker]:hidden btn btn-outline !min-h-[46px] !px-3.5 cursor-pointer" aria-label="Menu">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            </summary>
            <div className="absolute left-0 right-0 top-full bg-ink border-b border-graphite shadow-2xl px-[clamp(20px,4vw,48px)] py-4 flex flex-col text-[17px]">
              {[["/services", "All services"], ["/compare", "Prices"], ["/#memberships", "Memberships"], ["/areas", "Areas"], ["/blog", "Guides"], ["/about", "About"], ["/contact", "Contact"], ["/quote", "Photo quote"], ["/account", "My bookings"]].map(([h, l]) => (
                <Link key={h} href={h} className="py-2 font-medium hover:text-ignition">{l}</Link>
              ))}
            </div>
          </details>
          <Link href="/book" className="btn btn-primary !min-h-[46px] whitespace-nowrap">Book now</Link>
        </div>
      </div>
    </header>
  );
}

export function StickyBookBar() {
  return (
    <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-ink/95 backdrop-blur border-t border-line p-3 flex gap-2.5" style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}>
      <a href={whatsappLink("Hi 247 Detailing, I'd like to book a detail")} className="btn btn-outline flex-1 !px-3 whitespace-nowrap"><Chat /> {site.whatsapp ? "WhatsApp" : "Message us"}</a>
      <Link href="/book" className="btn btn-primary flex-[2]">Book now <Arrow /></Link>
    </div>
  );
}

export function SiteFooter() {
  const socials = [
    ["Instagram", site.instagram],
    ["TikTok", site.tiktok],
    ["Facebook", site.facebook],
  ].filter(([, u]) => u);
  return (
    <footer className="border-t border-graphite pb-24 lg:pb-0">
      <div className="wrap grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_1.2fr_1.2fr]">
        <div className="flex flex-col gap-3.5">
          <Logo width={140} title="247 Detailing" />
          <span className="text-[11px] font-semibold tracking-[0.5em] text-chrome">DETAILING</span>
          <p className="text-sm text-muted max-w-xs">Showroom finish. Any hour. Mobile detailing across London, open 24/7.</p>
        </div>
        <div className="flex flex-col gap-2.5 text-[15px]">
          <div className="label !text-muted mb-1">Company</div>
          <Link href="/about" className="hover:text-ignition">About us</Link>
          <Link href="/contact" className="hover:text-ignition">Contact</Link>
          <Link href="/compare" className="hover:text-ignition">Compare packages</Link>
          <Link href="/gift-vouchers" className="hover:text-ignition">Gift vouchers</Link>
          <Link href="/blog" className="hover:text-ignition">Guides</Link>
          {site.phone && <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="hover:text-ignition">{site.phone}</a>}
          {site.email && <a href={`mailto:${site.email}`} className="hover:text-ignition">{site.email}</a>}
          <a href={whatsappLink()} className="hover:text-ignition">WhatsApp</a>
          <Link href="/quote" className="hover:text-ignition">Photo quote</Link>
          <Link href="/account" className="hover:text-ignition">My bookings</Link>
          {socials.map(([n, u]) => <a key={n} href={u} className="hover:text-ignition" rel="noopener">{n}</a>)}
        </div>
        <div className="flex flex-col gap-2.5 text-[15px]">
          <div className="label !text-muted mb-1">Services</div>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-chrome">
            {POPULAR.map((slug) => SEO_SERVICES.find((x) => x.slug === slug)).filter(Boolean).map((s) => <Link key={s!.slug} href={`/services/${s!.slug}`} className="hover:text-ignition">{s!.name}</Link>)}
            <Link href="/services" className="text-ignition font-semibold">All {SEO_SERVICES.length} services →</Link>
          </div>
        </div>
        <div className="flex flex-col gap-2.5 text-[15px]">
          <div className="label !text-muted mb-1">Areas</div>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-chrome">
            {AREAS.map((a) => <Link key={a.slug} href={`/areas/${a.slug}`} className="hover:text-ignition">{a.name}</Link>)}
          </div>
        </div>
      </div>
      <div className="wrap flex flex-wrap justify-between gap-3 pb-8 text-[13px] text-dim">
        <span>© {new Date().getFullYear()} 247 Detailing. Hayes, West London.</span>
        <span className="flex gap-5"><Link href="/privacy" className="hover:text-bone">Privacy</Link><Link href="/terms" className="hover:text-bone">Booking terms</Link><Link href="/detailer" className="hover:text-bone">Detailer login</Link></span>
      </div>
    </footer>
  );
}
