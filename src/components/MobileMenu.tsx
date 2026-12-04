"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const LINKS: [string, string][] = [
  ["/book", "Book now"], ["/services", "All services"], ["/compare", "Prices"], ["/#gallery", "Our work"], ["/#memberships", "Memberships"], ["/areas", "Areas"],
  ["/blog", "Guides"], ["/about", "About"], ["/contact", "Contact"], ["/quote", "Photo quote"], ["/account", "My bookings"],
];

// Phone and tablet menu. Closes when a link is tapped, when the page changes, on Escape and when tapping outside it.
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  // Also close on back/forward and on same-page jumps (#memberships), which don't change the path.
  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener("hashchange", close);
    window.addEventListener("popstate", close);
    return () => { window.removeEventListener("hashchange", close); window.removeEventListener("popstate", close); };
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [open]);

  return (
    <div ref={ref} className="xl:hidden">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Menu"} className="btn btn-outline !min-h-[46px] !px-3.5">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <nav id="mobile-menu" aria-label="Menu" onClickCapture={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }} className="absolute left-0 right-0 top-full bg-ink border-b border-graphite shadow-2xl px-[clamp(20px,4vw,48px)] py-4 flex flex-col text-[17px]">
          {LINKS.map(([h, l]) => (
            <Link key={h} href={h} onClick={() => setOpen(false)} className="py-2.5 font-medium hover:text-ignition">{l}</Link>
          ))}
        </nav>
      )}
    </div>
  );
}
