import Link from "next/link";
import { Photo } from "../Photo";
import { CompareSlider } from "./CompareSlider";
import type { PhotoName } from "@/lib/photos";
import { Arrow, Check } from "../icons";
import { site } from "@/lib/site";

/** Gold strip of reasons to book, straight under the hero. */
export function GoldStrip() {
  const items = [
    ["Fully mobile", "Home, work or car park"],
    ["Spotless water", "Purified rinse, no water marks"],
    ["Top products", "3M, Meguiar’s, Koch-Chemie"],
    ["Pay on the day", "20 deposit on first bookings only"],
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
          <CompareSlider before="e63-before" after="e63-after" title="Mercedes-AMG E63" />
          <CompareSlider before="wheel-before" after="wheel-after" title="Alloy wheels" />
          <CompareSlider before="door-before" after="door-after" title="Door cards" />
          <CompareSlider before="carpet-before" after="seats-after" title="Carpets and seats" />
        </div>
      </div>
    </section>
  );
}

type Tile = [PhotoName, string] | ["video", string, string];
const GALLERY: Tile[] = [
  // Column order: CSS columns fill top to bottom, so this order keeps the same make apart on phones (2 columns) and desktops (3).
  ["purosangue", "Ferrari Purosangue"], ["polo-gti", "VW Polo GTI"], ["g63-black-front", "Mercedes-AMG G 63"],
  ["rrs-interior", "Range Rover Sport · interior"], ["polo-gti-interior", "VW Polo GTI · interior"], ["c63-black", "Mercedes-AMG C-Class"],
  ["video", "x5-finish", "BMW X5 · finished"], ["gle63-white", "Mercedes-AMG GLE"], ["911-foam", "Porsche 911 · snow foam"],
  ["c-cab", "Mercedes C-Class Cabriolet"], ["macan-wheel", "Porsche Macan"], ["bentley-black", "Bentley Continental GT"],
  ["911-interior", "Porsche 911 · interior"], ["bentley-blue", "Bentley Continental GT"], ["rrs-red-front", "Range Rover Sport"],
  ["vw-interior-2", "Interior valet"], ["rrs-grey", "Range Rover Sport"], ["engine", "Engine bay clean"],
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
          {GALLERY.map((tile) => {
            const caption = tile[0] === "video" ? tile[2] : tile[1];
            const key = tile[0] === "video" ? tile[1] : tile[0];
            return (
              <figure key={key} className="break-inside-avoid relative overflow-hidden rounded-lg group">
                {tile[0] === "video"
                  ? <video src={`/video/${tile[1]}.mp4`} poster={`/video/${tile[1]}-poster.webp`} autoPlay muted loop playsInline preload="metadata" width={720} height={1280} aria-label={`${caption}: walk-round video`} className="w-full h-auto block aspect-[3/4] object-cover" />
                  : <Photo name={tile[0]} sizes="(min-width: 1024px) 33vw, 50vw" className="w-full h-auto block transition-transform duration-500 group-hover:scale-[1.03]" />}
                <figcaption className="absolute inset-x-0 bottom-0 px-3.5 py-2.5 text-[14px] font-semibold bg-gradient-to-t from-black/80 to-transparent">{caption}</figcaption>
                {tile[0] === "video" && <span className="absolute left-2.5 top-2.5 px-2.5 py-1 rounded bg-ink/85 text-bone text-[12px] font-bold tracking-[0.14em] uppercase">Video</span>}
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
