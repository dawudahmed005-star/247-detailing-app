import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { PLANS, price } from "@/lib/pricing";
import { AREAS } from "@/lib/areas";
import { site, whatsappLink } from "@/lib/site";
import { Photo } from "../Photo";
import type { PhotoName } from "@/lib/photos";
import { Arrow, Check } from "../icons";
import { Packages } from "./Packages";

const MAKES = ["Hatchbacks", "Saloons", "Estates", "SUVs", "4×4s", "MPVs", "Vans", "Coupés", "3M", "Meguiar’s", "Koch-Chemie", "Bilt Hamber", "Autoglym", "Spotless water"];

const HERO_PHOTOS: PhotoName[] = ["f8", "rrs-red-front", "g63-black", "bentley-black", "purosangue", "gle63-white", "c63-black", "e63-after", "bentley-blue"];

export function Hero({ kicker, title, accent, intro, bookHref = "/book", bookLabel = "Book online", secondaryHref = "/#services", secondaryLabel = "See prices", image }: { kicker: string; title: string; accent: string; intro: string; bookHref?: string; bookLabel?: string; secondaryHref?: string; secondaryLabel?: string; image?: PhotoName }) {
  const pic = image ?? HERO_PHOTOS[[...title].reduce((n, c) => n + c.charCodeAt(0), 0) % HERO_PHOTOS.length];
  return (
    <section className="bg-ink">
      <div className="grid lg:grid-cols-2">
        <div className="relative order-first lg:order-last min-h-[300px] sm:min-h-[420px] lg:min-h-[640px] overflow-hidden lg:border-l-[6px] lg:border-ignition">
          <Photo name={pic} priority sizes="(min-width: 1024px) 50vw, 100vw" className="absolute inset-0 w-full h-full object-cover" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent lg:hidden" />
        </div>
        <div className="flex flex-col justify-center gap-6 px-[clamp(20px,5vw,72px)] pt-8 pb-[clamp(48px,7vw,96px)] lg:py-[clamp(56px,6vw,96px)]">
          <div className="label">{kicker}</div>
          <h1 className="display text-[clamp(44px,6vw,92px)] leading-[0.98]">{title}<br /><span className="text-ignition">{accent}</span></h1>
          <p className="max-w-[560px] text-[clamp(17px,1.5vw,20px)] leading-relaxed text-chrome">{intro}</p>
          <div className="flex flex-wrap gap-3.5">
            <Link href={bookHref} className="btn btn-primary">{bookLabel} <Arrow /></Link>
            <Link href={secondaryHref} className="btn btn-outline">{secondaryLabel}</Link>
          </div>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 max-w-[520px] text-[15px] font-semibold">
            {["Fully mobile", "Spotless purified water", "No deposit for returning customers", "Call-outs 24/7"].map((t) => (
              <li key={t} className="flex items-center gap-2.5"><span className="text-ignition"><Check /></span>{t}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function MakesStrip() {
  const row = MAKES.map((m) => (
    <span key={m} className="flex items-center gap-7"><span className="display text-[22px] text-[#6b6964] whitespace-nowrap">{m}</span><span className="text-ignition" aria-hidden>/</span></span>
  ));
  return (
    <div className="border-y border-graphite py-5 overflow-hidden" aria-label={`Cars we look after include ${MAKES.join(", ")}`}>
      <div className="marquee flex gap-7 w-max" aria-hidden>{row}{row}</div>
    </div>
  );
}

export function Points() {
  const pts = [
    ["Open 24/7", "Book online for 7am to 7pm. Out-of-hours call-outs any time: message us on WhatsApp."],
    ["Fully mobile", "We bring our own water and power, with purified spotless water for a streak-free finish."],
    ["Priced by car type", "Hatchback, saloon, estate, SUV, 4x4 or van: a clear price for your car."],
    ["Know when we’ll arrive", "Your detailer messages you with how many minutes away they are."],
  ];
  return (
    <div className="wrap grid gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
      {pts.map(([t, d]) => (
        <div key={t} className="flex flex-col gap-1.5"><div className="display text-[22px]">{t}</div><div className="text-[15px] text-muted">{d}</div></div>
      ))}
    </div>
  );
}

export async function ServicesSection() {
  const db = await getDb();
  const services = await db.select().from(schema.services).where(eq(schema.services.active, true)).orderBy(asc(schema.services.sort));
  const addons = await db.select().from(schema.addons).where(eq(schema.addons.active, true)).orderBy(asc(schema.addons.sort));
  return (
    <section id="services" className="wrap flex flex-col gap-10 py-[clamp(64px,8vw,120px)] scroll-mt-24">
      <div className="flex flex-wrap justify-between items-end gap-5">
        <div className="flex flex-col gap-4"><div className="label">Packages</div><h2 className="display text-[clamp(32px,4.4vw,56px)] leading-[1.02]">Every level of care,<br />from a quick valet to ceramic.</h2></div>
        <p className="max-w-[380px] text-[15px] leading-relaxed text-muted">Pick your car type to see your price, and tap “Read more” for everything that’s included. Add extras when you book.</p>
      </div>
      <Packages services={services} addons={addons} />
    </section>
  );
}

export function HowItWorks() {
  const steps = [
    ["01", "Choose your package", "Pick your car type, see the exact price and add any extras."],
    ["02", "Pick a time", "Book any slot from 7am to 7pm. For 7pm to 7am, message us on WhatsApp."],
    ["03", "We message on the way", "Your detailer tells you how many minutes away they are."],
    ["04", "Pay on the day", "First booking? A 20 deposit secures your slot. After that, there’s nothing to pay up front."],
  ];
  return (
    <section className="bg-panel border-y border-graphite">
      <div className="wrap flex flex-col gap-10 py-[clamp(64px,8vw,110px)]">
        <div className="flex flex-col gap-4"><div className="label">How it works</div><h2 className="display text-[clamp(32px,4.4vw,56px)] leading-[1.02]">Booked in two minutes.<br />Done at your door.</h2></div>
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([n, t, d], i) => (
            <div key={n} className={`flex flex-col gap-3 pt-5 border-t-2 ${i === 2 ? "border-ignition" : "border-line"}`}>
              <div className="font-mono text-[13px] text-ignition">{n}</div>
              <h3 className="display text-[22px]">{t}</h3>
              <p className="text-[15px] leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TrackingSection() {
  const timeline: [string, boolean][] = [["Booked", true], ["On the way: about 15 minutes", true], ["Arrived", false], ["Done", false]];
  return (
    <section id="track" className="wrap flex flex-wrap items-center gap-14 py-[clamp(64px,8vw,120px)] scroll-mt-24">
      <div className="flex-[1_1_320px] flex justify-center">
        <div className="w-[300px] max-w-full p-3.5 bg-graphite rounded-[40px] border border-line-2">
          <div className="rounded-[28px] overflow-hidden bg-ink p-5 flex flex-col gap-5 min-h-[420px]">
            <div className="font-mono text-[11px] tracking-[0.12em] text-muted">MESSAGES</div>
            <div className="self-start max-w-[85%] bg-panel border border-line rounded-2xl rounded-bl-sm p-3.5 text-[15px] leading-snug">Hi Sam, your detailer is on the way and about <b className="text-ignition">15 minutes</b> away. Follow your booking: 247detailing.co.uk/track</div>
            <div className="flex flex-col gap-3 mt-auto border-t border-line pt-4">
              {timeline.map(([t, done]) => (
                <div key={t} className="flex items-center gap-3 text-sm"><span className={`w-3 h-3 rounded-full border-2 ${done ? "bg-ignition border-ignition" : "border-line-2"}`} /><span className={done ? "text-bone" : "text-muted"}>{t}</span></div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="flex-[999_1_420px] min-w-0 flex flex-col gap-5">
        <div className="label">On the day</div>
        <h2 className="display text-[clamp(32px,4.4vw,56px)] leading-[1.02]">Know exactly<br />when we’ll arrive.</h2>
        <p className="max-w-[520px] text-[17px] leading-relaxed text-chrome">No waiting in all day. When your detailer sets off, they message you with how many minutes away they are, and your booking page shows every step.</p>
        <ul className="flex flex-col gap-3">
          {["A message with how many minutes away we are", "Your detailer’s name before they arrive", "Updates when they arrive, start and finish"].map((t) => (
            <li key={t} className="flex gap-2.5 text-base text-chrome"><Check className="text-ignition mt-1 shrink-0" />{t}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export const isPlaceholderBio = (bio: string | null) => !!bio && /^Edit (this profile|or switch off)/.test(bio);

export async function DetailersSection() {
  const db = await getDb();
  // Starter profiles ("Edit this profile…") stay hidden until they're filled in from the back office.
  const ds = (await db.select().from(schema.detailers).where(eq(schema.detailers.active, true))).filter((d) => !isPlaceholderBio(d.bio));
  if (!ds.length) return null;
  return (
    <section className="wrap flex flex-col gap-8 pb-[clamp(64px,8vw,110px)]">
      <div className="flex flex-col gap-4"><div className="label">Your detailers</div><h2 className="display text-[clamp(30px,4vw,48px)] leading-[1.02]">Choose who looks after your car.</h2></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ds.map((d) => (
          <div key={d.id} className="card p-6 flex gap-4 items-start">
            {d.photoUrl ? <img src={d.photoUrl} alt="" className="w-16 h-16 shrink-0 rounded-full object-cover" /> : <div className="w-16 h-16 shrink-0 rounded-full bg-graphite border border-line-2 flex items-center justify-center display text-xl text-ignition">{d.name.slice(0, 1)}</div>}
            <div className="flex flex-col gap-1.5"><div className="display text-xl">{d.name}</div><p className="text-sm text-muted leading-relaxed">{d.bio}</p>{d.areas && <div className="font-mono text-[11px] tracking-wider text-dim uppercase">{d.areas}</div>}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function MembershipsSection() {
  return (
    <section id="memberships" className="bg-panel border-y border-graphite scroll-mt-24">
      <div className="wrap flex flex-col gap-10 py-[clamp(64px,8vw,120px)]">
        <div className="flex flex-wrap justify-between items-end gap-5">
          <div className="flex flex-col gap-4"><div className="label">Memberships</div><h2 className="display text-[clamp(32px,4.4vw,56px)] leading-[1.02]">Always clean.<br />Never think about it.</h2></div>
          <p className="max-w-[360px] text-[15px] leading-relaxed text-muted">Monthly plans for cars that need to look right every day. Pause or cancel any time.</p>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {PLANS.map((p) => {
            const f = "featured" in p && p.featured;
            return (
              <article key={p.id} className={`flex flex-col gap-5 p-8 rounded-md border ${f ? "bg-bone text-ink border-bone" : "bg-panel border-line"}`}>
                <div className="flex justify-between items-baseline gap-3 flex-wrap"><h3 className="display text-[26px]">{p.name}</h3>{f && <div className="font-mono text-[11px] tracking-[0.12em] text-ignition-dark">RECOMMENDED</div>}</div>
                <div className="flex items-baseline gap-1.5"><span className="display text-5xl">{price(p.price)}</span><span className={`text-[15px] ${f ? "text-[#3a3b40]" : "text-muted"}`}>/month</span></div>
                <div className="font-semibold">{p.summary}</div>
                <ul className="flex flex-col gap-2.5 flex-1">
                  {p.perks.map((x) => <li key={x} className={`flex gap-2.5 text-[15px] ${f ? "text-[#3a3b40]" : "text-muted"}`}><Check className={`${f ? "text-ignition-dark" : "text-ignition"} mt-1 shrink-0`} />{x}</li>)}
                </ul>
                <Link href={`/memberships/join?plan=${p.id}`} className={`btn ${f ? "btn-primary" : "btn-outline"}`}>Join {p.name}</Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function AreasSection({ highlight }: { highlight?: string }) {
  return (
    <section id="areas" className="wrap flex flex-col gap-8 py-[clamp(64px,8vw,110px)] scroll-mt-24">
      <div className="flex flex-col gap-4"><div className="label">Areas we cover</div><h2 className="display text-[clamp(32px,4.4vw,56px)] leading-[1.02]">North West London<br />and all around it.</h2></div>
      <div className="flex flex-wrap gap-2.5">
        {AREAS.map((a) => (
          <Link key={a.slug} href={`/areas/${a.slug}`} className={`px-4 py-2.5 rounded-full border text-[15px] whitespace-nowrap hover:border-bone ${highlight === a.slug ? "border-ignition text-ignition" : "border-line-2"}`}>{a.name}</Link>
        ))}
      </div>
      <p className="text-[15px] text-muted">Based in Colindale, NW9. No travel charge within 20 miles; further out, we still come for a small mileage charge. <Link href="/areas#zone" className="underline">See our zone map</Link>.</p>
    </section>
  );
}

export function TrustSection() {
  const items = [
    site.insured ? ["Fully insured", "Motor trade cover for your car while it’s in our care, including the work we do on it."] : ["Careful by default", "Paint checked by hand before any machine touches it."],
    ["Spotless water", "Every car is rinsed with purified, deionised water, so it dries with no water spots or limescale marks."],
    ["Only the best products", "3M, Meguiar’s, Koch-Chemie, Bilt Hamber and Autoglym. Professional products, matched to your paint, leather and trims."],
    ["Rain or shine", "We work in the rain. If you’d rather move your booking, we’ll reschedule it free of charge."],
  ];
  return (
    <section className="bg-bone text-ink">
      <div className="wrap grid gap-10 py-[clamp(64px,8vw,110px)] lg:grid-cols-[1fr_1.4fr]">
        <div className="flex flex-col gap-4"><div className="label !text-ignition-dark">About 247</div><h2 className="display text-[clamp(32px,4.4vw,56px)] leading-[1.02]">Your car,<br />your clock.</h2>
          <p className="text-lg leading-relaxed text-[#3a3b40] max-w-md">247 Detailing is a mobile valeting and detailing service based in Colindale, NW9. We come to your home or work, bring everything with us, and are open 24/7 for out-of-hours call-outs.</p></div>
        <div className="grid gap-6 sm:grid-cols-2">
          {items.map(([t, d]) => (
            <div key={t} className="flex flex-col gap-2 pt-5 border-t-2 border-ink/15"><div className="display text-xl">{t}</div><p className="text-[15px] leading-relaxed text-[#3a3b40]">{d}</p></div>
          ))}
        </div>
      </div>
    </section>
  );
}

export const FAQ_ITEMS: [string, string][] = [
  ["How is the price worked out?", "By your car type and the package you choose, plus any extras. You see the full price, line by line, before you book. First-time customers pay a 20 deposit, which comes off the total. Returning customers pay everything on the day."],
  ["What are your hours?", "Standard hours are 7am to 7pm, every day. We’re also open 24/7 for out-of-hours and emergency call-outs: for 7pm to 7am, message us on WhatsApp. Out-of-hours prices vary with the job and the time, so we agree the price with you before we set off. Out of hours we offer the quick packages: Exterior, Interior and Mini Valet. Everything else is daytime only."],
  ["Do you need water or power?", "No. We bring our own water and power, and rinse with purified spotless water so the car dries without water marks."],
  ["Where do you cover?", "We’re based in Colindale, NW9. There’s no travel charge within 20 miles. Further out we still come, for 1 per mile beyond 20 miles. In central London the Congestion Charge (18) is added for jobs during charging hours."],
  ["What if it rains?", "We work in the rain. If you’d prefer to move your booking, we’ll reschedule it free of charge."],
  ["Can I cancel or move my booking?", "Yes, free of charge up to 24 hours before your slot, from your account or by messaging us."],
];

export function FaqSection() {
  return (
    <section id="faq" className="wrap grid gap-10 py-[clamp(64px,8vw,110px)] lg:grid-cols-[1fr_1.6fr] scroll-mt-24">
      <div className="flex flex-col gap-4"><div className="label">FAQ</div><h2 className="display text-[clamp(32px,4.4vw,56px)] leading-[1.02]">Good questions.</h2>
        <p className="text-muted">Anything else? <a href={whatsappLink()} className="underline">Message us</a>, any hour.</p></div>
      <div className="flex flex-col">
        {FAQ_ITEMS.map(([q, a]) => (
          <details key={q} className="group border-b border-line py-5">
            <summary className="flex justify-between items-center gap-4 cursor-pointer list-none text-lg font-semibold">{q}<span className="text-ignition text-2xl leading-none transition group-open:rotate-45">+</span></summary>
            <p className="mt-3 text-[15px] leading-relaxed text-muted max-w-2xl">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="wrap pb-[clamp(64px,8vw,110px)]">
      <div className="card !rounded-lg p-[clamp(28px,5vw,64px)] flex flex-wrap items-center justify-between gap-8">
        <div className="flex flex-col gap-3"><h2 className="display text-[clamp(30px,4vw,52px)] leading-[1.02]">Ready when you are.<br /><span className="text-ignition">Day or night.</span></h2><p className="text-muted">Book in two minutes. Pay on the day, with a 20 deposit on first bookings only.</p></div>
        <div className="flex flex-wrap gap-3"><Link href="/book" className="btn btn-primary">Book a detail <Arrow /></Link><Link href="/quote" className="btn btn-outline">Get a photo quote</Link></div>
      </div>
    </section>
  );
}

export function JsonLd() {
  const logo = `${site.url}/logo.png`;
  const business = {
    "@type": "AutoWash",
    "@id": `${site.url}/#business`,
    name: "247 Detailing",
    logo,
    image: [logo, `${site.url}/og.jpg`],
    description: "Mobile car valeting and detailing from Colindale, NW9, across London. Standard hours 7am to 7pm, out-of-hours call-outs 24/7.",
    address: { "@type": "PostalAddress", addressLocality: "Colindale", addressRegion: "London", postalCode: "NW9", addressCountry: "GB" },
    url: site.url,
    telephone: site.phone || undefined,
    email: site.email || undefined,
    openingHours: "Mo-Su 00:00-23:59",
    areaServed: AREAS.map((a) => ({ "@type": "Place", name: `${a.name}, London` })),
    priceRange: "££–£££",
  };
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${site.url}/#organization`, name: "247 Detailing", url: site.url, logo: { "@type": "ImageObject", url: logo, width: 1024, height: 1024 } },
      { "@type": "WebSite", "@id": `${site.url}/#website`, name: "247 Detailing", alternateName: "247detailing.co.uk", url: site.url, publisher: { "@id": `${site.url}/#organization` } },
      business,
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
