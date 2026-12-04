import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { PLANS, gbp } from "@/lib/pricing";
import { AREAS } from "@/lib/areas";
import { site, whatsappLink } from "@/lib/site";
import { Logo } from "../Logo";
import { Arrow, Check } from "../icons";
import { Packages } from "./Packages";

const MAKES = ["Porsche", "Ferrari", "Lamborghini", "McLaren", "Aston Martin", "Bentley", "Rolls-Royce", "Range Rover", "Mercedes-AMG", "BMW M", "Audi RS", "Tesla"];

export function Hero({ kicker, title, accent, intro, bookHref = "/book", bookLabel = "Book a detail", secondaryHref = "/#services", secondaryLabel = "See prices" }: { kicker: string; title: string; accent: string; intro: string; bookHref?: string; bookLabel?: string; secondaryHref?: string; secondaryLabel?: string }) {
  return (
    <section className="wrap flex flex-wrap items-center gap-12 pt-[clamp(48px,8vw,110px)] pb-[clamp(48px,7vw,96px)]">
      <div className="flex-[999_1_520px] min-w-0 flex flex-col gap-6">
        <div className="label">{kicker}</div>
        <h1 className="display font-black text-[clamp(46px,7.2vw,108px)] leading-[0.94]">{title}<br /><span className="text-ignition">{accent}</span></h1>
        <p className="max-w-[560px] text-[clamp(17px,1.5vw,20px)] leading-relaxed text-chrome">{intro}</p>
        <div className="flex flex-wrap gap-3.5">
          <Link href={bookHref} className="btn btn-primary">{bookLabel} <Arrow /></Link>
          <Link href={secondaryHref} className="btn btn-outline">{secondaryLabel}</Link>
        </div>
      </div>
      <div className="hidden lg:flex flex-[1_1_360px] min-w-0 relative aspect-square max-h-[500px] card !rounded-lg overflow-hidden flex-col items-center justify-center gap-5">
        <div aria-hidden className="sweep absolute inset-y-0 left-0 w-[22%] bg-gradient-to-r from-transparent via-white/[0.07] to-transparent" />
        <div className="w-[74%] max-w-[380px]"><Logo width="100%" /></div>
        <div className="text-[13px] font-medium tracking-[0.7em] pl-[0.7em] text-chrome">DETAILING</div>
        <div className="absolute left-5 bottom-5 flex items-center gap-2.5 px-3.5 py-2.5 bg-ink border border-line rounded-full text-[13px] text-chrome">
          <span className="pulse-dot w-2 h-2 rounded-full bg-[#3DDC84]" />Booking open 24/7
        </div>
      </div>
    </section>
  );
}

export function MakesStrip() {
  const row = MAKES.map((m) => (
    <span key={m} className="flex items-center gap-7"><span className="display text-[22px] text-[#55575d] whitespace-nowrap">{m}</span><span className="text-ignition" aria-hidden>/</span></span>
  ));
  return (
    <div className="border-y border-graphite py-5 overflow-hidden" aria-label={`Cars we look after include ${MAKES.join(", ")}`}>
      <div className="marquee flex gap-7 w-max" aria-hidden>{row}{row}</div>
    </div>
  );
}

export function Points() {
  const pts = [
    ["Book any hour", "Online 24/7, including nights, weekends and bank holidays."],
    ["Fully mobile", "We bring our own water and power, and capture our run-off."],
    ["Choose your detailer", "Book the same person every time if you like."],
    ["Track them live", "Follow your detailer to your door on a map."],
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
        <div className="flex flex-col gap-4"><div className="label">Packages</div><h2 className="display text-[clamp(32px,4.4vw,56px)] leading-[1.02]">Every level of care,<br />from weekly wash to ceramic.</h2></div>
        <p className="max-w-[380px] text-[15px] leading-relaxed text-muted">Choose your car size to see your price. Pay a small deposit to book and the rest when the job is done. Night and early slots cost the same.</p>
      </div>
      <Packages services={services} addons={addons} />
    </section>
  );
}

export function HowItWorks() {
  const steps = [
    ["01", "Choose your detail", "Pick your car size and package and see the exact price."],
    ["02", "Pick a time and detailer", "Any hour, any day. Choose a detailer or let us match you."],
    ["03", "Track them live", "Follow your detailer to your door, with a live arrival time."],
    ["04", "Drive away gleaming", "Pay the balance when you’re happy with the result."],
  ];
  return (
    <section className="bg-panel border-y border-graphite">
      <div className="wrap flex flex-col gap-10 py-[clamp(64px,8vw,110px)]">
        <div className="flex flex-col gap-4"><div className="label">How it works</div><h2 className="display text-[clamp(32px,4.4vw,56px)] leading-[1.02]">Booked in two minutes.<br />Done while you sleep.</h2></div>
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
  return (
    <section id="track" className="wrap flex flex-wrap items-center gap-14 py-[clamp(64px,8vw,120px)] scroll-mt-24">
      <div className="flex-[1_1_320px] flex justify-center">
        <div className="w-[300px] max-w-full p-3.5 bg-graphite rounded-[40px] border border-line-2">
          <div className="rounded-[28px] overflow-hidden bg-ink">
            <svg viewBox="0 0 270 300" className="block w-full h-[300px] bg-[#121315]" aria-hidden>
              <g stroke="#24262B" strokeWidth="10" fill="none"><path d="M-10 70 H290" /><path d="M-10 190 H290" /><path d="M60 -10 V310" /><path d="M190 -10 V310" /><path d="M-10 260 L120 130 L290 120" /></g>
              <path d="M60 280 V190 H190 V70" stroke="#FF4D17" strokeWidth="4" fill="none" strokeDasharray="2 8" strokeLinecap="round" />
              <circle cx="60" cy="235" r="16" fill="#FF4D17" opacity=".25" /><circle cx="60" cy="235" r="9" fill="#FF4D17" /><circle cx="190" cy="70" r="8" fill="#F2F1EE" />
            </svg>
            <div className="p-4.5 flex flex-col gap-3 p-5">
              <div className="font-mono text-[11px] tracking-[0.12em] text-ignition">ON THE WAY</div>
              <div className="display text-[28px]">14 min away</div>
              <div className="h-1.5 bg-line rounded"><div className="w-[62%] h-1.5 bg-ignition rounded" /></div>
              <div className="text-[13px] text-muted">Example: your detailer driving to Mount Street, W1K</div>
            </div>
          </div>
        </div>
      </div>
      <div className="flex-[999_1_420px] min-w-0 flex flex-col gap-5">
        <div className="label">Live tracking</div>
        <h2 className="display text-[clamp(32px,4.4vw,56px)] leading-[1.02]">Watch your detailer<br />arrive, minute by minute.</h2>
        <p className="max-w-[520px] text-[17px] leading-relaxed text-chrome">No waiting in for a vague time slot. Every booking comes with a private tracking page: once your detailer sets off you see them on the map with a live arrival time.</p>
        <ul className="flex flex-col gap-3">
          {["Live map from the moment they leave", "Your detailer’s name before they arrive", "Updates when they arrive, start and finish"].map((t) => (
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
                <div className="flex items-baseline gap-1.5"><span className="display text-5xl">{gbp(p.price)}</span><span className={`text-[15px] ${f ? "text-[#3a3b40]" : "text-muted"}`}>/month</span></div>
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
      <div className="flex flex-col gap-4"><div className="label">Areas we cover</div><h2 className="display text-[clamp(32px,4.4vw,56px)] leading-[1.02]">Central London and<br />everywhere around it.</h2></div>
      <div className="flex flex-wrap gap-2.5">
        {AREAS.map((a) => (
          <Link key={a.slug} href={`/areas/${a.slug}`} className={`px-4 py-2.5 rounded-full border text-[15px] whitespace-nowrap hover:border-bone ${highlight === a.slug ? "border-ignition text-ignition" : "border-line-2"}`}>{a.name}</Link>
        ))}
      </div>
      <p className="text-[15px] text-muted">Based in Hayes, West London. Somewhere else in London or the Home Counties? <Link href="/quote" className="underline">Ask us</Link>, we probably cover it.</p>
    </section>
  );
}

export function TrustSection() {
  const items = [
    site.insured ? ["Fully insured", "Motor trade cover for your car while it’s in our care, including the work we do on it."] : ["Careful by default", "Paint checked by hand before any machine touches it."],
    ["No run-off into drains", "Rinseless washing and a water-capture mat, so nothing goes into the street drains."],
    ["Quiet and discreet", "Battery tools, tidy kit and no fuss at your building or mews."],
    ["Pay when you’re happy", "A small deposit secures the slot; the balance is due when the job’s done."],
  ];
  return (
    <section className="bg-bone text-ink">
      <div className="wrap grid gap-10 py-[clamp(64px,8vw,110px)] lg:grid-cols-[1fr_1.4fr]">
        <div className="flex flex-col gap-4"><div className="label !text-ignition-dark">About 247</div><h2 className="display text-[clamp(32px,4.4vw,56px)] leading-[1.02]">Your car,<br />your clock.</h2>
          <p className="text-lg leading-relaxed text-[#3a3b40] max-w-md">247 Detailing exists because people who own serious cars don’t have time to wait around for a car wash. We work to your schedule: before work, after dinner, overnight while it’s parked.</p></div>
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
  ["How does the deposit work?", "You pay a small deposit online to secure your slot: £20–£30 on Maintenance and Full Detail, 25% on Enhancement, Paint Correction and Ceramic. The balance is paid when the job is finished."],
  ["Can I cancel or move my booking?", "Yes. Move or cancel up to 24 hours before your slot and your deposit is refunded or carried over. Inside 24 hours the deposit covers the slot we held for you."],
  ["Do you need water or power?", "No. We bring our own water and power and capture our run-off, so we can work in mews, underground car parks and residents’ bays."],
  ["Do you really work at night?", "Yes. Book any hour. Night and early-morning slots cost the same, and in central London they avoid Congestion Charge hours."],
  ["Which areas do you cover?", "All of central and West London, plus most of Greater London and nearby towns. Enter your postcode when you book and we’ll confirm straight away."],
  ["How long does each package take?", "Maintenance about 1.5 hours, Full Detail 3–4 hours, Enhancement a day, Paint Correction and Ceramic one to two days."],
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
        <div className="flex flex-col gap-3"><h2 className="display text-[clamp(30px,4vw,52px)] leading-[1.02]">Ready when you are.<br /><span className="text-ignition">Day or night.</span></h2><p className="text-muted">Book in two minutes. Small deposit, balance when you’re happy.</p></div>
        <div className="flex flex-wrap gap-3"><Link href="/book" className="btn btn-primary">Book a detail <Arrow /></Link><Link href="/quote" className="btn btn-outline">Get a photo quote</Link></div>
      </div>
    </section>
  );
}

export function JsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "AutoWash",
    name: "247 Detailing",
    description: "Mobile car detailing for sports and high-end cars in London, open 24/7.",
    url: site.url,
    telephone: site.phone || undefined,
    email: site.email || undefined,
    openingHours: "Mo-Su 00:00-23:59",
    areaServed: AREAS.map((a) => ({ "@type": "Place", name: `${a.name}, London` })),
    priceRange: "££–£££",
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
