"use client";
import { useRef, useState } from "react";
import { Photo } from "../Photo";
import type { PhotoName } from "@/lib/photos";

/** Before/after photo you drag or swipe across. Works with mouse, touch and keyboard. */
export function CompareSlider({ before, after, title }: { before: PhotoName; after: PhotoName; title: string }) {
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef(false);
  const move = (x: number) => {
    const r = box.current?.getBoundingClientRect();
    if (r) setPos(Math.min(100, Math.max(0, ((x - r.left) / r.width) * 100)));
  };
  return (
    <figure className="card overflow-hidden flex flex-col">
      <div ref={box} className="relative aspect-[4/5] select-none touch-pan-y cursor-ew-resize bg-panel"
        onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); move(e.clientX); }}
        onPointerMove={(e) => { if (drag.current) move(e.clientX); }}
        onPointerUp={() => { drag.current = false; }} onPointerCancel={() => { drag.current = false; }}>
        <Photo name={after} sizes="(min-width: 1024px) 34vw, 100vw" className="absolute inset-0 w-full h-full object-cover pointer-events-none" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Photo name={before} sizes="(min-width: 1024px) 34vw, 100vw" className="absolute inset-0 w-full h-full object-cover pointer-events-none" />
        </div>
        <span className="absolute left-2.5 top-2.5 px-2.5 py-1 rounded text-[12px] font-bold tracking-[0.14em] uppercase bg-ink/85 text-bone pointer-events-none">Before</span>
        <span className="absolute right-2.5 top-2.5 px-2.5 py-1 rounded text-[12px] font-bold tracking-[0.14em] uppercase bg-ignition text-ink pointer-events-none">After</span>
        <div className="absolute inset-y-0 w-[3px] -ml-[1.5px] bg-ignition pointer-events-none" style={{ left: `${pos}%` }}>
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-ignition text-ink flex items-center justify-center shadow-lg">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6" /></svg>
          </span>
        </div>
        <input type="range" min={0} max={100} value={Math.round(pos)} onChange={(e) => setPos(Number(e.target.value))}
          aria-label={`${title}: slide to compare before and after`} className="sr-only" />
      </div>
      <figcaption className="px-4 py-3 text-[15px] font-semibold flex justify-between gap-3">{title}<span className="text-muted font-medium text-sm">Drag to compare</span></figcaption>
    </figure>
  );
}
