"use client";
import Link from "next/link";
import { useState } from "react";
import { SIZES, depositFor, durationLabel, gbp, priceFor } from "@/lib/pricing";
import { Arrow, Check } from "../icons";

type Service = { id: number; slug: string; name: string; summary: string; includes: string; durationMins: number; priceStandard: number; priceSuv: number; priceSupercar: number; depositType: string; depositValue: number; featured: boolean };
type Addon = { id: number; name: string; description: string | null; price: number };

export function Packages({ services, addons }: { services: Service[]; addons: Addon[] }) {
  const [size, setSize] = useState<string>("standard");
  return (
    <div className="flex flex-col gap-8">
      <div role="tablist" aria-label="Car size" className="flex flex-wrap gap-2">
        {SIZES.map((s) => (
          <button key={s.id} role="tab" aria-selected={size === s.id} onClick={() => setSize(s.id)}
            className={`min-h-[44px] px-4 rounded-full border text-sm font-medium transition ${size === s.id ? "bg-bone text-ink border-bone" : "border-line-2 text-chrome hover:border-bone"}`}>
            {s.label}
          </button>
        ))}
      </div>
      <div className="grid gap-3.5 grid-cols-1 sm:grid-cols-2 xl:grid-cols-5">
        {services.map((s) => {
          const price = priceFor(s, size);
          return (
            <article key={s.id} className={`card flex flex-col gap-4 p-6 ${s.featured ? "!border-ignition" : ""}`}>
              {s.featured && <div className="self-start font-mono text-[11px] tracking-[0.12em] bg-ignition text-ink px-2 py-1 rounded-sm">MOST BOOKED</div>}
              <div className="flex flex-col gap-1.5">
                <h3 className="display text-[22px] leading-tight">{s.name}</h3>
                <div className="font-mono text-[13px] text-muted">{durationLabel(s.durationMins)}</div>
              </div>
              <div>
                <div className="font-mono text-[11px] tracking-[0.14em] text-muted">FROM</div>
                <div className="display text-[36px] leading-none text-ignition">{gbp(price)}</div>
                <div className="text-xs text-muted mt-1.5">{gbp(depositFor(s, price))} deposit to book</div>
              </div>
              <ul className="flex flex-col gap-2.5 flex-1">
                {s.includes.split("\n").map((i) => (
                  <li key={i} className="flex gap-2.5 text-[15px] leading-snug text-chrome"><Check className="text-ignition shrink-0 mt-1" />{i}</li>
                ))}
              </ul>
              <Link href={`/book?service=${s.slug}&size=${size}`} className="btn btn-outline justify-between">Book now <Arrow /></Link>
            </article>
          );
        })}
      </div>
      {addons.length > 0 && (
        <div className="flex flex-col gap-4 pt-2">
          <h3 className="display text-xl">Add-ons</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {addons.map((a) => (
              <div key={a.id} className="border border-line rounded-md p-4 flex flex-col gap-1">
                <div className="font-semibold">{a.name}</div>
                <div className="text-sm text-muted flex-1">{a.description}</div>
                <div className="font-mono text-ignition text-sm mt-1">+{gbp(a.price)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
