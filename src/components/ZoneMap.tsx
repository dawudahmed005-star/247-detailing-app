"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import "leaflet/dist/leaflet.css";
import { BASE, CONGESTION_CHARGE, FREE_MILES, MAX_MILES, PER_MILE, VEHICLE_TYPES, price, quote } from "@/lib/pricing";

type Service = { id: number; slug: string; name: string; priceSmall: number | null; priceMedium: number | null; priceLarge: number | null; priceXl: number | null; priceStandard: number; depositType: string; depositValue: number; durationMins: number };
type Result = { postcode: string; lat: number | null; lng: number | null; miles: number | null; zone: "free" | "extra" | "quote"; travel: number; congestion: boolean; district: string | null };

const MILE = 1609.344;

/** Map of our free zone (30 miles from Colindale) with a postcode checker that prices travel and a package. */
export function ZoneMap({ services }: { services: Service[] }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<import("leaflet").Map | null>(null);
  const pin = useRef<import("leaflet").Marker | null>(null);
  const [pc, setPc] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [type, setType] = useState("hatchback");
  const [svcId, setSvcId] = useState(services.find((s) => s.slug === "full-valet")?.id ?? services[0]?.id);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = await import("leaflet");
      if (cancelled || !el.current || map.current) return;
      const m = L.map(el.current, { zoomControl: false, scrollWheelZoom: false }).setView([BASE.lat, BASE.lng], 8);
      map.current = m;
      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", { attribution: "© OpenStreetMap contributors © CARTO", maxZoom: 19 }).addTo(m);
      L.control.zoom({ position: "bottomright" }).addTo(m);
      L.circle([BASE.lat, BASE.lng], { radius: MAX_MILES * MILE, color: "#FF4D17", weight: 1, dashArray: "4 6", fillOpacity: 0.03 }).addTo(m);
      const free = L.circle([BASE.lat, BASE.lng], { radius: FREE_MILES * MILE, color: "#FF4D17", weight: 2, fillColor: "#FF4D17", fillOpacity: 0.12 }).addTo(m);
      L.marker([BASE.lat, BASE.lng], { icon: L.divIcon({ className: "", iconSize: [18, 18], iconAnchor: [9, 9], html: `<div style="width:18px;height:18px;border-radius:50%;background:#FF4D17;border:3px solid #0B0B0C"></div>` }), title: "247 Detailing, Colindale NW9" }).addTo(m).bindTooltip("247 Detailing · Colindale, NW9", { direction: "top" });
      m.fitBounds(free.getBounds().pad(0.15));
    })();
    return () => { cancelled = true; };
  }, []);

  async function check() {
    setErr(""); setBusy(true);
    try {
      const r = await fetch("/api/postcode", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ postcode: pc }) });
      const j = await r.json();
      if (!j.ok) { setErr(j.error); setRes(null); return; }
      setRes(j); setPc(j.postcode);
      const L = await import("leaflet");
      if (map.current && j.lat != null) {
        const icon = L.divIcon({ className: "", iconSize: [22, 22], iconAnchor: [11, 11], html: `<div style="width:22px;height:22px;border-radius:50%;background:#F2F1EE;border:3px solid #0B0B0C;box-shadow:0 0 0 8px rgba(242,241,238,.2)"></div>` });
        if (pin.current) pin.current.setLatLng([j.lat, j.lng]); else pin.current = L.marker([j.lat, j.lng], { icon }).addTo(map.current);
        pin.current.bindTooltip(j.postcode, { permanent: true, direction: "top", offset: [0, -12] });
        map.current.fitBounds(L.latLngBounds([[BASE.lat, BASE.lng], [j.lat, j.lng]]).pad(0.3));
      }
    } catch { setErr("Couldn’t check that postcode. Try again."); } finally { setBusy(false); }
  }

  const svc = services.find((s) => s.id === svcId);
  const est = svc && res && res.zone !== "quote" ? quote({ service: svc, typeId: type, addons: [], miles: res.miles }) : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] items-start">
      <div className="card overflow-hidden">
        <div ref={el} className="h-[420px] sm:h-[520px] w-full bg-[#121315]" role="img" aria-label={`Map of our service area: no travel charge within ${FREE_MILES} miles of Colindale, NW9`} />
        <div className="flex flex-wrap gap-x-6 gap-y-2 p-4 text-sm text-chrome border-t border-line">
          <span className="flex items-center gap-2"><span className="w-3.5 h-3.5 rounded-full bg-ignition/40 border-2 border-ignition" />Within {FREE_MILES} miles: no travel charge</span>
          <span className="flex items-center gap-2"><span className="w-3.5 h-3.5 rounded-full border-2 border-dashed border-ignition" />{FREE_MILES} to {MAX_MILES} miles: {price(PER_MILE)} per extra mile</span>
        </div>
      </div>
      <div className="card p-6 flex flex-col gap-4">
        <div className="label">Check your address</div>
        <div className="flex gap-3 items-end">
          <label className="field flex-1">Postcode<input className="input uppercase" value={pc} onChange={(e) => setPc(e.target.value)} onKeyDown={(e) => e.key === "Enter" && check()} placeholder="NW9 5XX" autoComplete="postal-code" /></label>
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
                    <p className="text-xs text-muted">Out-of-hours call-outs (7pm–7am) are double rate.</p>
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
