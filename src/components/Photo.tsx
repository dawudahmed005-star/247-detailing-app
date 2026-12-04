import { PHOTOS, type PhotoName } from "@/lib/photos";

/** One of our job photos, served small or large depending on the screen. */
export function Photo({ name, className = "", sizes = "(min-width: 1024px) 50vw, 100vw", priority = false, alt }: { name: PhotoName; className?: string; sizes?: string; priority?: boolean; alt?: string }) {
  const p = PHOTOS[name];
  const base = `/images/work/${name}`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`${base}-1600.webp`} srcSet={`${base}-800.webp 800w, ${base}-1600.webp ${p.w}w`} sizes={sizes}
      width={p.w} height={p.h} alt={alt ?? p.alt} className={className}
      loading={priority ? "eager" : "lazy"} decoding="async" {...(priority ? { fetchPriority: "high" as const } : {})} />
  );
}
