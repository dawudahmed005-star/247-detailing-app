"use client";
import { PriceNote } from "../PriceNote";
import Link from "next/link";
import { useState } from "react";
import { VEHICLE_TYPES, allowedOutOfHours, durationLabel, price, priceFor } from "@/lib/pricing";
import { ReadMore } from "../PackageDetails";
import { Arrow, Check } from "../icons";

type Service = {
  id: number; slug: string; name: string; summary: string; includes: string; details: string | null; durationMins: number; category: string; nightOk: boolean;
  priceSmall: number | null; priceMedium: number | null; priceLarge: number | null; priceXl: number | null; priceStandard: number;
  depositType: string; depositValue: number; featured: boolean;
};
type Addon = { id: number; name: string; description: string | null; price: number };

export function Packages({ services, addons }: { services: Service[]; addons: Addon[] }) {
  const [type, setType] = useState<string>("medium");
  const groups: [string, Service[]][] = [["Valeting", services.filter((s) => s.category !== "detail")], ["Detailing and protection", services.filter((s) => s.category === "detail")]];
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2 max-w-md">
        <label className="field">Your car size
          <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
            {VEHICLE_TYPES.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
          </select>
        </label>
        <p className="text-sm text-muted">{VEHICLE_TYPES.find((v) => v.id === type)?.kinds}. <a href="/compare#sizes" className="underline text-chrome">Which size is my car?</a></p>
      </div>
      {groups.map(([title, list]) => list.length > 0 && (
        <div key={title} className="flex flex-col gap-4">
          <h3 className="label">{title}</h3>
          <div className="grid gap-3.5 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((s) => (
              <article key={s.id} className={`card flex flex-col gap-4 p-6 ${s.featured ? "!border-ignition" : ""}`}>
                <div className="flex justify-between items-start gap-3">
                  <div className="flex flex-col gap-1.5">
                    {s.featured && <div className="self-start font-mono text-[11px] tracking-[0.12em] bg-ignition text-ink px-2 py-1 rounded-sm">MOST BOOKED</div>}
                    <h4 className="display text-[22px] leading-tight">{s.name}</h4>
                    <div className="font-mono text-[12px] text-muted uppercase tracking-wider">{durationLabel(s.durationMins)}{!allowedOutOfHours(s, s.durationMins) && " · Daytime only"}</div>
                  </div>
                  <div className="text-right shrink-0">
                    {s.category === "detail" && <div className="font-mono text-[11px] tracking-[0.14em] text-muted">FROM</div>}
                    <div className="display text-[36px] leading-none text-ignition">{price(priceFor(s, type))}</div>
                  </div>
                </div>
                <p className="text-sm text-chrome">{s.summary}</p>
                <ul className="flex flex-col gap-2 flex-1">
                  {s.includes.split("\n").map((i) => (
                    <li key={i} className="flex gap-2.5 text-[15px] leading-snug text-chrome"><Check className="text-ignition shrink-0 mt-1" />{i}</li>
                  ))}
                </ul>
                <ReadMore details={s.details} />
                <Link href={`/book?service=${s.slug}&size=${type}`} className="btn btn-outline justify-between">Book {s.name} <Arrow /></Link>
              </article>
            ))}
          </div>
        </div>
      ))}
      {addons.length > 0 && (
        <div className="flex flex-col gap-4 pt-2">
          <h3 className="label">Extras: add to any package</h3>
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {addons.map((a) => (
              <div key={a.id} className="border border-line rounded-md p-4 flex justify-between gap-3">
                <div className="flex flex-col gap-1"><div className="font-semibold">{a.name}</div><div className="text-sm text-muted">{a.description}</div></div>
                <div className="font-mono text-ignition text-sm shrink-0">+{price(a.price)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      <PriceNote className="max-w-3xl" />
      <p className="text-sm text-muted max-w-3xl">Standard hours 7am to 7pm. Quick valets can also be booked for evenings and early mornings, priced when you book. Travel beyond 20 miles of Colindale and the Congestion Charge are added where they apply.</p>
    </div>
  );
}
