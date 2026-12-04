import Link from "next/link";
import { Photo } from "../Photo";
import type { PhotoName } from "@/lib/photos";
import { Arrow, Check } from "../icons";
import { site } from "@/lib/site";

/** Gold strip of reasons to book, straight under the hero. */
export function GoldStrip() {
  const items = [
    ["Fully mobile", "Home, work or car park"],
    ["Spotless water", "Purified rinse, no water marks"],
    ["Top products", "3M, Meguiar’s, Koch-Chemie"],
    ["20 deposit to book", "The rest paid on the day"],
  ];
  return (
    <section aria-label="Why book us" className="bg-ignition text-ink">
      <div className="wrap grid gap-x-8 gap-y-4 py-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(([t, d]) => (
          <div key={t} className="flex items-center gap-3">
            <span className="shrink-0 w-9 h-9 rounded-full bg-ink text-ignition flex items-center justify-center"><Check /></span>
            <div><div className="display text-[19px] leading-tight">{t}</div><div className="text-[14px] font-semibold opacity-80">{d}</div></div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Pair({ before, after, title }: { before: PhotoName; after: PhotoName; title: string }) {
  return (
    <figure className="card overflow-hidden flex flex-col">
      <div className="grid grid-cols-2 gap-px bg-line">
        {([[before, "Before"], [after, "After"]] as const).map(([n, l]) => (
          <div key={l} className="relative aspect-[3/4] bg-panel">
            <Photo name={n} sizes="(min-width: 1024px) 20vw, 50vw" className="absolute inset-0 w-full h-full object-cover" />
            <span className={`absolute left-2.5 top-2.5 px-2.5 py-1 rounded text-[12px] font-bold tracking-[0.14em] uppercase ${l === "After" ? "bg-ignition text-ink" : "bg-ink/85 text-bone"}`}>{l}</span>
          </div>
        ))}
      </div>
      <figcaption className="px-4 py-3 text-[15px] font-semibold">{title}</figcaption>
    </figure>
  );
}

function Clip({ src, poster, label }: { src: string; poster: string; label: string }) {
  return (
    <div className="relative aspect-[9/16] bg-panel">
      <video src={src} poster={poster} autoPlay muted loop playsInline preload="metadata" aria-label={`Range Rover ${label.toLowerCase()} cleaning`} className="absolute inset-0 w-full h-full object-cover" />
      <span className={`absolute left-2.5 top-2.5 px-2.5 py-1 rounded text-[12px] font-bold tracking-[0.14em] uppercase ${label === "After" ? "bg-ignition text-ink" : "bg-ink/85 text-bone"}`}>{label}</span>
    </div>
  );
}

/** Before and after: real jobs, plates blurred. */
export function BeforeAfter() {
  return (
    <section id="results" className="wrap flex flex-col gap-10 pt-[clamp(24px,3vw,48px)] pb-[clamp(64px,8vw,120px)] scroll-mt-24">
      <div className="flex flex-wrap justify-between items-end gap-5">
        <div className="flex flex-col gap-4"><div className="label">Before and after</div><h2 className="display text-[clamp(32px,4.4vw,56px)]">See the difference</h2></div>
        <p className="max-w-[380px] text-[15px] leading-relaxed text-muted">Real cars we’ve looked after, inside and out. Number plates are blurred to protect our customers.</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] items-start">
        <figure className="card overflow-hidden flex flex-col">
          <div className="grid grid-cols-2 gap-px bg-line">
            <Clip src="/video/rr-before.mp4" poster="/video/rr-before-poster.webp" label="Before" />
            <Clip src="/video/rr-after.mp4" poster="/video/rr-after-poster.webp" label="After" />
          </div>
          <figcaption className="px-4 py-3 text-[15px] font-semibold">Range Rover · exterior</figcaption>
        </figure>
        <div className="grid gap-5 sm:grid-cols-2">
          <Pair before="e63-before" after="e63-after" title="Mercedes-AMG E63 · exterior" />
          <Pair before="wheel-before" after="wheel-after" title="Alloy wheels" />
          <Pair before="door-before" after="door-after" title="Door cards · interior" />
          <Pair before="carpet-before" after="seats-after" title="Carpets and seats · interior" />
        </div>
      </div>
    </section>
  );
}

const GALLERY: [PhotoName, string][] = [
  ["purosangue", "Ferrari Purosangue"], ["bentley-black", "Bentley Continental GT"], ["rrs-red-front", "Range Rover Sport"],
  ["911-foam", "Porsche 911 · snow foam"], ["c63-black", "Mercedes-AMG C-Class"], ["bentley-blue", "Bentley Continental GT"],
  ["x5-rear", "BMW X5"], ["rrs-grey", "Range Rover Sport"], ["vw-interior-2", "Interior valet"],
  ["c-cab", "Mercedes C-Class Cabriolet"], ["c-foam", "Snow foam pre-wash"], ["engine", "Engine bay clean"],
];

/** Gallery of finished cars. */
export function Gallery() {
  return (
    <section id="gallery" className="bg-panel border-y border-line scroll-mt-24">
      <div className="wrap flex flex-col gap-10 py-[clamp(64px,8vw,120px)]">
        <div className="flex flex-wrap justify-between items-end gap-5">
          <div className="flex flex-col gap-4"><div className="label">Our work</div><h2 className="display text-[clamp(32px,4.4vw,56px)]">Cars we look after</h2></div>
          <div className="flex flex-wrap gap-3">
            {site.instagram && <a href={site.instagram} target="_blank" rel="noopener" className="btn btn-outline">See more on Instagram</a>}
            <Link href="/book" className="btn btn-primary">Book yours <Arrow /></Link>
          </div>
        </div>
        <div className="columns-2 lg:columns-3 gap-4 [&>figure]:mb-4">
          {GALLERY.map(([n, t]) => (
            <figure key={n} className="break-inside-avoid relative overflow-hidden rounded-lg group">
              <Photo name={n} sizes="(min-width: 1024px) 33vw, 50vw" className="w-full h-auto block transition-transform duration-500 group-hover:scale-[1.03]" />
              <figcaption className="absolute inset-x-0 bottom-0 px-3.5 py-2.5 text-[14px] font-semibold bg-gradient-to-t from-black/80 to-transparent">{t}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
