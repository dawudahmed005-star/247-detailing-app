"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BASE, CONGESTION_CHARGE, FREE_MILES, MAX_MILES, PER_MILE, VEHICLE_TYPES, price, quote } from "@/lib/pricing";

type Service = { id: number; slug: string; name: string; priceSmall: number | null; priceMedium: number | null; priceLarge: number | null; priceXl: number | null; priceStandard: number; depositType: string; depositValue: number; durationMins: number };
type Result = { postcode: string; lat: number | null; lng: number | null; miles: number | null; zone: "free" | "extra" | "quote"; travel: number; congestion: boolean; district: string | null };

const MILE = 1609.344;
const ORIGIN = "Colindale, London NW9";
/** Pixels per mile on a Google map at this zoom, at our latitude (standard Web Mercator scale). */
const pxPerMile = (z: number) => (MILE * 2 ** z * 256) / (40075016.686 * Math.cos((BASE.lat * Math.PI) / 180));
const embed = (q: string) => `https://maps.google.com/maps?${q}&hl=en&output=embed`;

/** Google map of our free zone (20 miles from Colindale) with a postcode checker that shows the route and prices travel and a package. */
export function ZoneMap({ services }: { services: Service[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [view, setView] = useState<"zone" | "route">("zone");
  const [pc, setPc] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [type, setType] = useState("medium");
  const [svcId, setSvcId] = useState(services.find((s) => s.slug === "full-valet")?.id ?? services[0]?.id);

  useEffect(() => {
    if (!box.current) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  // Zoom so the whole free-zone circle fits: 9 on most screens, 8 on very narrow ones.
  const z = w >= 340 ? 9 : 8;
  const rFree = FREE_MILES * pxPerMile(z);
  const r60 = MAX_MILES * pxPerMile(z);
  const zoneSrc = embed(`q=${encodeURIComponent(ORIGIN)}&ll=${BASE.lat},${BASE.lng}&z=${z}`);
  const routeSrc = res ? embed(`saddr=${encodeURIComponent(ORIGIN)}&daddr=${encodeURIComponent(res.postcode)}`) : "";
  const openLink = res ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(ORIGIN)}&destination=${encodeURIComponent(res.postcode)}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ORIGIN)}`;

  async function check() {
    setErr(""); setBusy(true);
    try {
      const r = await fetch("/api/postcode", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ postcode: pc }) });
      const j = await r.json();
      if (!j.ok) { setErr(j.error); setRes(null); return; }
      setRes(j); setPc(j.postcode);
      setView("route");
    } catch { setErr("Couldn’t check that postcode. Try again."); } finally { setBusy(false); }
  }

  const svc = services.find((s) => s.id === svcId);
  const est = svc && res && res.zone !== "quote" ? quote({ service: svc, typeId: type, addons: [], miles: res.miles }) : null;

  return (
    <div className="grid gap-6 grid-cols-1 lg:grid-cols-[1.4fr_1fr] items-start">
      <div className="card overflow-hidden">
        {res && (
          <div className="flex gap-2 p-3 border-b border-line" role="tablist" aria-label="Map view">
            {(["zone", "route"] as const).map((v) => (
              <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)}
                className={`px-4 min-h-[40px] rounded-full border text-sm ${view === v ? "border-ignition bg-ignition/10" : "border-line-2"}`}>{v === "zone" ? "Our zone" : `Route to ${res.postcode}`}</button>
            ))}
          </div>
        )}
        <div ref={box} className="relative h-[420px] sm:h-[540px] w-full bg-[#121315] overflow-hidden">
          {w > 0 && view === "zone" && (
            <>
              <iframe key={zoneSrc} src={zoneSrc} title={`Google map of our service area around ${ORIGIN}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 w-full h-full border-0" />
              {/* The zone rings sit on top of the map, so the map is fixed in place here. */}
              <div className="absolute inset-0" aria-hidden="true" />
              <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
                <circle cx="50%" cy="50%" r={r60} fill="rgba(201,162,74,0.04)" stroke="#C9A24A" strokeWidth="1.5" strokeDasharray="5 7" />
                <circle cx="50%" cy="50%" r={rFree} fill="rgba(201,162,74,0.14)" stroke="#C9A24A" strokeWidth="2.5" />
              </svg>
              <a href={openLink} target="_blank" rel="noopener" className="absolute right-3 bottom-3 btn btn-outline !min-h-[40px] !px-3 text-xs bg-ink/90">Open in Google Maps ↗</a>
            </>
          )}
          {view === "route" && res && (
            <iframe key={routeSrc} src={routeSrc} title={`Google Maps route from ${ORIGIN} to ${res.postcode}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 w-full h-full border-0" />
          )}
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 p-4 text-sm text-chrome border-t border-line">
          <span className="flex items-center gap-2"><span className="w-3.5 h-3.5 rounded-full bg-ignition/40 border-2 border-ignition" />Within {FREE_MILES} miles: no travel charge</span>
          <span className="flex items-center gap-2"><span className="w-3.5 h-3.5 rounded-full border-2 border-dashed border-ignition" />{FREE_MILES} to {MAX_MILES} miles: {price(PER_MILE)} per extra mile</span>
          {view === "route" && res && <a href={openLink} target="_blank" rel="noopener" className="underline text-ignition">Open route in Google Maps ↗</a>}
        </div>
      </div>
      <div className="card p-6 flex flex-col gap-4">
        <div className="label">Check your address</div>
        <div className="flex gap-3 items-end">
          <label className="field flex-1 min-w-0">Postcode<input className="input uppercase w-full" value={pc} onChange={(e) => setPc(e.target.value)} onKeyDown={(e) => e.key === "Enter" && check()} placeholder="NW9 5XX" autoComplete="postal-code" /></label>
          <button type="button" className="btn btn-primary" onClick={check} disabled={busy || pc.trim().length < 5}>{busy ? "…" : "Check"}</button>
        </div>
        {err && <p className="text-sm text-ignition">{err}</p>}
        {res && (
          <div className="flex flex-col gap-3 text-[15px]">
            {res.zone === "free" && <p className="text-[#3DDC84] font-semibold">In our zone{res.miles != null && `: ${Math.round(res.miles)} miles from Colindale`}. No travel charge.</p>}
            {res.zone === "extra" && <p><b>Out of our zone, but we can still come.</b> <span className="text-chrome">{res.postcode} is {Math.round(res.miles ?? 0)} miles away, so travel adds <b className="text-bone">{price(res.travel)}</b>.</span></p>}
            {res.zone === "quote" && <p><b>Outside our online booking area{res.miles != null && ` (${Math.round(res.miles)} miles)`}.</b> <span className="text-chrome">We can still come to you. <Link href="/quote" className="underline text-ignition">Send us your address</Link> and we’ll price the travel.</span></p>}
            {res.congestion && <p className="text-sm text-chrome">In or near the Congestion Charge zone: {price(CONGESTION_CHARGE)} is added for jobs during charging hours (7am–6pm weekdays, 12pm–6pm weekends).</p>}
            {res.zone !== "quote" && (
              <div className="border-t border-line pt-4 flex flex-col gap-3">
                <div className="text-sm font-semibold">Price it up</div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="field">Car type<select className="input" value={type} onChange={(e) => setType(e.target.value)}>{VEHICLE_TYPES.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}</select></label>
                  <label className="field">Package<select className="input" value={svcId} onChange={(e) => setSvcId(Number(e.target.value))}>{services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
                </div>
                {est && svc && (
                  <div className="rounded-md border border-line-2 p-4 flex flex-col gap-1.5 text-sm">
                    {est.lines.map((l, i) => <div key={i} className="flex justify-between gap-3"><span className="text-chrome">{l.label}</span><span className="font-mono">{price(l.amount)}</span></div>)}
                    <div className="flex justify-between gap-3 border-t border-line pt-2 mt-1 font-semibold"><span>Total (7am–7pm)</span><span className="font-mono text-ignition">{price(est.total)}</span></div>
                    <p className="text-xs text-muted">Out of hours (7pm–7am)? Message us on WhatsApp: prices vary.</p>
                  </div>
                )}
                {svc && <Link href={`/book?service=${svc.slug}&size=${type}`} className="btn btn-primary">Book {svc.name}</Link>}
              </div>
            )}
          </div>
        )}
        {!res && <p className="text-sm text-muted">Based in Colindale, NW9. No travel charge within {FREE_MILES} miles. Further out, we still come for {price(PER_MILE)} per mile beyond {FREE_MILES} miles.</p>}
      </div>
    </div>
  );
}
