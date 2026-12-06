"use client";
import { RegFinder, sizeLine } from "@/components/SizeFinder";
import { extraStatus } from "@/lib/packageExtras";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  CONGESTION_CHARGE, DAY_END, DAY_START, FREE_MILES, MAX_NIGHT_MINUTES, OUT_OF_HOURS_MULTIPLIER, PER_MILE, VEHICLE_TYPES,
  allowedOutOfHours, depositFor, durationLabel, price, priceFor, quote, vehicleType,
} from "@/lib/pricing";
import { ReadMore } from "../PackageDetails";
import { Arrow, Back, Check } from "../icons";

type Service = {
  id: number; slug: string; name: string; summary: string; includes: string; details: string | null; durationMins: number; category: string; nightOk: boolean;
  priceSmall: number | null; priceMedium: number | null; priceLarge: number | null; priceXl: number | null; priceStandard: number;
  depositType: string; depositValue: number; featured: boolean;
};
type Catalog = {
  services: Service[];
  addons: { id: number; name: string; description: string | null; price: number; durationMins: number }[];
  detailers: { id: number; name: string; bio: string | null; photoUrl: string | null; areas: string | null }[];
};
type Slot = { start: string; label: string; offPeak: boolean; outOfHours: boolean; detailerIds: number[] };
type PcInfo = { postcode: string; zone: "free" | "extra" | "quote"; miles: number | null; travel: number; congestion: boolean; district: string | null };

const STEPS = ["Car", "Package", "Where", "When", "You", "Confirm"];

function addDays(d: string, n: number) {
  const [y, m, dd] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, dd + n)).toISOString().slice(0, 10);
}
function dayLabel(d: string) {
  const dt = new Date(d + "T12:00:00Z");
  return { wd: dt.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" }), dm: dt.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }) };
}
const when = (iso: string, long = true) => new Date(iso).toLocaleString("en-GB", { timeZone: "Europe/London", weekday: long ? "long" : "short", day: "numeric", month: long ? "long" : "short", hour: "2-digit", minute: "2-digit" });
const dayOnly = (s: Service, mins: number) => !allowedOutOfHours(s, mins);

export type Prefill = {
  you?: { name: string; email: string; phone: string }; again?: boolean; size?: string;
  car?: { make: string; model: string; colour: string; reg: string }; serviceId?: number; addonIds?: number[];
  postcode?: string; address?: string; parking?: string; detailerId?: number | null;
};

function Modal({ title, children, footer, onClose }: { title: string; children: React.ReactNode; footer?: React.ReactNode; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [onClose]);
  const pad = "px-[clamp(20px,4vw,32px)]";
  return (
    <div className="fixed inset-0 z-[60] bg-black/70 flex items-end sm:items-center justify-center p-0 sm:p-6" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
        className="bg-panel border border-line w-full sm:max-w-2xl max-h-[92vh] rounded-t-xl sm:rounded-lg flex flex-col overflow-hidden">
        <div className={`flex justify-between items-start gap-4 pt-[clamp(20px,4vw,28px)] pb-4 ${pad}`}>
          <h2 className="display text-2xl leading-tight">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="btn btn-outline !min-h-[40px] !px-3">✕</button>
        </div>
        <div className={`overflow-auto flex-1 flex flex-col gap-5 pb-5 ${pad}`}>{children}</div>
        {footer && <div className={`border-t border-line py-4 ${pad}`} style={{ paddingBottom: "max(16px, env(safe-area-inset-bottom))" }}>{footer}</div>}
      </div>
    </div>
  );
}

export function BookingFlow({ catalog, initialService, initialSize, today, prefill, payOnline, regLookup = false }: { catalog: Catalog; initialService?: string; initialSize?: string; today: string; prefill?: Prefill; payOnline: boolean; regLookup?: boolean }) {
  const [step, setStep] = useState(0);
  const [type, setType] = useState(vehicleType(prefill?.size ?? initialSize)?.id ?? "");
  const [car, setCar] = useState(prefill?.car ?? { make: "", model: "", colour: "", reg: "" });
  // Size picked by hand wins over the one we work out from the make and model.
  const [typeTouched, setTypeTouched] = useState(!!(prefill?.size ?? initialSize));
  // A plate lookup's size (which also knows the body type) wins while the make and model are unchanged.
  const [regSize, setRegSize] = useState<{ key: string; size: string } | null>(null);
  const carSize = sizeLine(car.make, car.model, regSize && regSize.key === `${car.make}|${car.model}` ? regSize.size : null);
  const carSizeId = carSize?.size;
  useEffect(() => { if (carSizeId && !typeTouched) setType(carSizeId); }, [carSizeId, typeTouched]);
  const [serviceId, setServiceId] = useState<number | null>(prefill?.serviceId ?? catalog.services.find((s) => s.slug === initialService)?.id ?? null);
  const [addonIds, setAddonIds] = useState<number[]>(prefill?.addonIds ?? []);
  const [extrasOpen, setExtrasOpen] = useState(false);
  const [pcInput, setPcInput] = useState(prefill?.postcode ?? "");
  const [pc, setPc] = useState<PcInfo | null>(null);
  const [pcError, setPcError] = useState("");
  const [address, setAddress] = useState(prefill?.address ?? "");
  const [parking, setParking] = useState(prefill?.parking ?? "");
  const [detailerId, setDetailerId] = useState<number | null>(prefill?.detailerId ?? null);
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [nightAsk, setNightAsk] = useState<Slot | null>(null);
  const [you, setYou] = useState(prefill?.you ?? { name: "", email: "", phone: "" });
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [basketOpen, setBasketOpen] = useState(false);
  const autoAdvanced = useRef(false);

  const service = catalog.services.find((s) => s.id === serviceId) || null;
  // Drop extras the chosen package already includes.
  useEffect(() => {
    if (!service) return;
    setAddonIds((ids) => ids.filter((id) => !extraStatus(service.slug, catalog.addons.find((a) => a.id === id)?.name ?? "")));
  }, [service, catalog.addons]);
  const addons = catalog.addons.filter((a) => addonIds.includes(a.id) && !extraStatus(service?.slug, a.name));
  const minutes = (service?.durationMins ?? 0) + addons.reduce((s, a) => s + a.durationMins, 0);
  const q = service && type ? quote({ service, typeId: type, addons, start: slot ? new Date(slot.start) : null, durationMins: minutes, miles: pc?.miles ?? null, congestionZone: !!pc?.congestion }) : null;
  const deposit = service && q ? depositFor(service, q.total) : 0;
  const days = useMemo(() => Array.from({ length: 21 }, (_, i) => addDays(today, i)), [today]);
  const valets = catalog.services.filter((s) => s.category !== "detail");
  const details = catalog.services.filter((s) => s.category === "detail");

  useEffect(() => {
    if (step !== 3 || !serviceId) return;
    let live = true;
    setSlots(null);
    const qs = new URLSearchParams({ date, serviceId: String(serviceId), addons: addonIds.join(","), ...(detailerId ? { detailerId: String(detailerId) } : {}) });
    fetch(`/api/slots?${qs}`).then((r) => r.json()).then((j) => {
      if (!live) return;
      if (!(j.slots || []).length && date === today && !autoAdvanced.current) { autoAdvanced.current = true; setDate(addDays(today, 1)); return; }
      setSlots(j.slots || []);
    }).catch(() => live && setSlots([]));
    return () => { live = false; };
  }, [step, date, serviceId, addonIds, detailerId, today]);

  useEffect(() => { setSlot(null); }, [date, detailerId, serviceId, addonIds]);
  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); setBasketOpen(false); }, [step]);

  async function checkPostcode(value = pcInput) {
    setPcError("");
    const r = await fetch("/api/postcode", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ postcode: value }) });
    const j = await r.json();
    if (!j.ok) { setPc(null); setPcError(j.error); return false; }
    setPc(j);
    setPcInput(j.postcode);
    return j.zone !== "quote";
  }

  useEffect(() => {
    if (!prefill?.again || !prefill.postcode) return;
    checkPostcode(prefill.postcode).then((ok) => { if (ok && prefill.serviceId && vehicleType(prefill.size)) setStep(3); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit() {
    setBusy(true); setError("");
    try {
      const r = await fetch("/api/bookings", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ size: type, ...car, serviceId, addonIds, postcode: pc?.postcode, address, parkingNotes: parking, start: slot?.start, detailerId, ...you }),
      });
      const j = await r.json();
      if (!r.ok) { setError(j.error || "Something went wrong."); setBusy(false); return; }
      window.location.href = j.url;
    } catch {
      setError("Couldn’t reach the booking system. Check your connection and try again."); setBusy(false);
    }
  }

  function pickSlot(s: Slot) {
    if (s.outOfHours && slot?.start !== s.start) setNightAsk(s); else setSlot(s);
  }
  function next() {
    // Extras pop up once a package is chosen.
    if (step === 1) { setExtrasOpen(true); return; }
    setStep(step + 1);
  }

  const canNext = [
    !!type && car.make.trim() && car.model.trim(),
    !!service,
    !!pc && pc.zone !== "quote" && address.trim().length > 3,
    !!slot,
    you.name.trim() && /^\S+@\S+\.\S+$/.test(you.email) && you.phone.replace(/\D/g, "").length >= 10 && agree,
    true,
  ][step];

  const chosenDetailer = catalog.detailers.find((d) => d.id === (detailerId ?? slot?.detailerIds[0]));
  const t = vehicleType(type);
  const daySlots = slots?.filter((s) => !s.outOfHours) ?? [];
  const nightSlots = slots?.filter((s) => s.outOfHours) ?? [];
  const nightTotal = (s: Slot) => service && type ? quote({ service, typeId: type, addons, start: new Date(s.start), durationMins: minutes, miles: pc?.miles ?? null, congestionZone: !!pc?.congestion }).total : 0;

  const basket = (
    <div className="flex flex-col gap-3">
      {!service || !type ? <p className="text-sm text-muted">Choose your car type and package to see your price.</p> : (
        <>
          <div className="text-sm text-muted">{t?.label}{car.make && ` · ${car.make} ${car.model}`}</div>
          {q?.lines.map((l, i) => (
            <div key={i} className={`flex justify-between gap-3 ${l.kind === "package" ? "" : "text-sm text-chrome"}`}>
              <span className="flex items-center gap-2 min-w-0">
                {l.kind === "extra" && <button type="button" aria-label={`Remove ${l.label}`} className="text-muted hover:text-ignition shrink-0" onClick={() => setAddonIds(addonIds.filter((id) => catalog.addons.find((a) => a.id === id)?.name !== l.label))}>✕</button>}
                <span className={l.kind === "out_of_hours" ? "text-ignition" : ""}>{l.label}</span>
              </span>
              <span className="font-mono shrink-0">{l.kind === "package" ? "" : "+"}{price(l.amount)}</span>
            </div>
          ))}
          {step >= 2 && <button type="button" className="self-start text-sm text-ignition font-semibold" onClick={() => setExtrasOpen(true)}>{addons.length ? "Edit extras" : "+ Add extras"}</button>}
          <div className="border-t border-line pt-3 flex justify-between gap-3 font-semibold text-lg"><span>Total</span><span className="font-mono text-ignition">{q ? price(q.total) : "–"}</span></div>
          {!slot && <p className="text-xs text-muted">Daytime price shown. Evening and early-morning call-outs are priced when you pick a time.</p>}
          <p className="text-xs text-muted">Prices are a guide for a car in typical condition. We’ll agree any change with you before we start.</p>
          {q && <div className="flex flex-col gap-1 text-sm">
            <div className="flex justify-between gap-3"><span>{payOnline ? "First-booking deposit today" : "First-booking deposit"}</span><span className="font-mono">{price(deposit)}</span></div>
            <div className="flex justify-between gap-3 text-muted"><span>Balance on the day</span><span className="font-mono">{price(q.total - deposit)}</span></div>
            <p className="text-xs text-muted">Booked with us before? No deposit: we’ll recognise your email.</p>
          </div>}
          {slot && <div className="text-sm text-chrome border-t border-line pt-3">{when(slot.start, false)}{pc && ` · ${pc.postcode}`}</div>}
        </>
      )}
      <div className="text-xs text-muted border-t border-line pt-3">Need something different? <Link href="/quote" className="underline">Get a photo quote</Link></div>
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px] items-start">
      <div className="flex flex-col gap-6 min-w-0">
        <ol className="flex gap-1 overflow-x-auto -mx-1 px-1 pb-1" aria-label="Booking steps">
          {STEPS.map((s, i) => (
            <li key={s} className="flex-1 min-w-[64px]">
              <button type="button" disabled={i > step} onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined}
                className={`w-full text-left pt-2 border-t-2 text-[12px] sm:text-[13px] font-medium ${i === step ? "border-ignition text-bone" : i < step ? "border-bone/60 text-chrome" : "border-line text-dim"}`}>
                <span className="font-mono text-[11px] block">{String(i + 1).padStart(2, "0")}</span>{s}
              </button>
            </li>
          ))}
        </ol>

        <div className="card p-[clamp(18px,3vw,32px)] flex flex-col gap-6">
          {step === 0 && (
            <>
              <div className="flex flex-col gap-1.5"><h2 className="display text-2xl">What’s your car?</h2><p className="text-sm text-muted">Prices are set by the size of your car. Tell us what you drive and we’ll pick the size for you.</p></div>
              {regLookup && <RegFinder onFound={(r) => { setCar({ make: r.make, model: r.model, colour: car.colour || r.colour, reg: r.reg }); setRegSize(r.size ? { key: `${r.make}|${r.model}`, size: r.size } : null); if (r.size) { setType(r.size); setTypeTouched(false); } }} />}
              <div className="grid gap-4 grid-cols-2">
                <label className="field">Make<input className="input" value={car.make} onChange={(e) => setCar({ ...car, make: e.target.value })} placeholder="BMW" autoComplete="off" /></label>
                <label className="field">Model<input className="input" value={car.model} onChange={(e) => setCar({ ...car, model: e.target.value })} placeholder="X5" autoComplete="off" /></label>
                <label className="field">Colour (optional)<input className="input" value={car.colour} onChange={(e) => setCar({ ...car, colour: e.target.value })} /></label>
                <label className="field">Reg (optional)<input className="input uppercase" value={car.reg} onChange={(e) => setCar({ ...car, reg: e.target.value })} /></label>
              </div>
              <div role="status" aria-live="polite">
                {carSize ? (type === carSize.size
                  ? <p className="text-sm flex items-center gap-2"><Check /> <span>A {car.make} {car.model} is {carSize.a} <b>{carSize.label}</b>{carSize.note}. We’ve picked it for you.</span></p>
                  : <p className="text-sm flex flex-wrap items-center gap-2"><span>A {car.make} {car.model} is usually {carSize.a} <b>{carSize.label}</b>{carSize.note}.</span><button type="button" className="underline text-ignition" onClick={() => { setType(carSize.size); setTypeTouched(false); }}>Use {carSize.label}</button></p>)
                  : car.make.trim() && car.model.trim().length > 1 ? <p className="text-sm text-chrome">We don’t have that model listed yet. Pick the closest size below.</p> : null}
              </div>
              <div className="grid gap-2.5 grid-cols-1 sm:grid-cols-2">
                {VEHICLE_TYPES.map((v) => (
                  <button key={v.id} type="button" onClick={() => { setType(v.id); setTypeTouched(true); }} aria-pressed={type === v.id}
                    className={`text-left p-4 rounded-md border min-h-[72px] flex flex-col gap-1.5 ${type === v.id ? "border-ignition bg-ignition/10" : "border-line-2 hover:border-bone"}`}>
                    <span className="font-semibold flex justify-between gap-2">{v.label}{type === v.id && <Check />}</span>
                    <span className="text-sm text-chrome">{v.kinds}</span>
                    <span className="text-xs text-muted leading-relaxed">{v.examples}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div className="flex flex-col gap-1.5"><h2 className="display text-2xl">Choose your package</h2><p className="text-sm text-muted">Prices for your car type: {t?.label}. Tap “Read more” to see everything that’s included.</p></div>
              {[["Valeting", valets], ["Detailing and protection", details]].map(([title, list]) => (list as Service[]).length > 0 && (
                <div key={title as string} className="flex flex-col gap-3">
                  <div className="label">{title as string}</div>
                  {(list as Service[]).map((s) => {
                    const on = serviceId === s.id;
                    return (
                      <div key={s.id} onClick={() => setServiceId(s.id)} className={`p-5 rounded-md border flex flex-col gap-3 cursor-pointer ${on ? "border-ignition bg-ignition/10" : "border-line-2 hover:border-bone"}`}>
                        <div className="flex gap-4 justify-between items-start">
                          <div className="flex flex-col gap-1.5 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="display text-xl">{s.name}</span>
                              {s.featured && <span className="font-mono text-[10px] tracking-widest bg-ignition text-ink px-1.5 py-0.5 rounded-sm">MOST BOOKED</span>}
                            </div>
                            <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-muted uppercase tracking-wider">
                              <span>{durationLabel(s.durationMins)}</span>
                              {dayOnly(s, s.durationMins) && <span className="text-chrome">Daytime only, 7am–7pm</span>}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="display text-3xl text-ignition leading-none">{price(priceFor(s, type))}</div>
                            {s.category === "detail" && <div className="text-[11px] text-muted mt-1">from</div>}
                          </div>
                        </div>
                        <p className="text-sm text-chrome">{s.summary}</p>
                        <ul className="grid gap-1.5 sm:grid-cols-2 text-sm text-chrome">
                          {s.includes.split("\n").map((i) => <li key={i} className="flex gap-2"><span className="text-ignition" aria-hidden>✓</span>{i}</li>)}
                        </ul>
                        <div className="flex flex-wrap justify-between items-center gap-3">
                          <ReadMore details={s.details} />
                          <button type="button" onClick={(e) => { e.stopPropagation(); setServiceId(s.id); }} aria-pressed={on} className={`btn !min-h-[42px] !px-4 text-sm ${on ? "btn-primary" : "btn-outline"}`}>{on ? <><Check /> Selected</> : "Select"}</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </>
          )}

          {step === 2 && (
            <>
              <div className="flex flex-col gap-1.5"><h2 className="display text-2xl">Where’s the car?</h2><p className="text-sm text-muted">We’re based in Colindale, NW9. No travel charge within {FREE_MILES} miles.</p></div>
              <div className="flex gap-3 items-end">
                <label className="field flex-1">Postcode<input className="input uppercase" value={pcInput} onChange={(e) => { setPcInput(e.target.value); setPc(null); }} onKeyDown={(e) => e.key === "Enter" && checkPostcode()} placeholder="NW9 5XX" autoComplete="postal-code" /></label>
                <button type="button" className="btn btn-outline" onClick={() => checkPostcode()} disabled={pcInput.trim().length < 5}>Check</button>
              </div>
              {pcError && <p className="text-ignition text-sm">{pcError}</p>}
              {pc?.zone === "quote" && <div className="rounded-md border border-line-2 p-4 text-sm text-chrome flex flex-col gap-2"><b className="text-bone">Outside our booking zone{pc.miles != null && ` (${Math.round(pc.miles)} miles away)`}</b><span>We can still come to you, with travel priced separately. <Link href="/quote" className="underline text-ignition">Send a quote request</Link> with your address and we’ll reply with a price.</span></div>}
              {pc && pc.zone !== "quote" && (
                <>
                  <div className={`rounded-md border p-4 text-sm flex flex-col gap-1.5 ${pc.zone === "free" ? "border-[#3DDC84]/40" : "border-ignition/50"}`}>
                    {pc.zone === "free"
                      ? <span className="text-[#3DDC84] flex items-center gap-2 font-semibold"><Check /> We cover {pc.postcode}{pc.miles != null && `, ${Math.round(pc.miles)} miles from us`}. No travel charge.</span>
                      : <><b>Out of our zone, but we can still come.</b><span className="text-chrome">{pc.postcode} is {Math.round(pc.miles ?? 0)} miles from Colindale. Travel beyond {FREE_MILES} miles is {price(PER_MILE)} per mile: <b className="text-bone">+{price(pc.travel)}</b>.</span></>}
                    {pc.congestion && <span className="text-chrome">This address is in or near the Congestion Charge zone. {price(CONGESTION_CHARGE)} is added for jobs during charging hours (7am–6pm weekdays, 12pm–6pm weekends).</span>}
                    <Link href="/areas#zone" className="text-xs underline text-muted self-start" target="_blank">See our zone map</Link>
                  </div>
                  <label className="field">Address or where it’s parked<input className="input" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House number and street, or car park name" autoComplete="street-address" /></label>
                  <label className="field">Parking and access notes (optional)<textarea className="input !py-3" rows={3} value={parking} onChange={(e) => setParking(e.target.value)} placeholder="Driveway, permit bay, underground car park level -2…" /></label>
                </>
              )}
            </>
          )}

          {step === 3 && service && (
            <>
              <div className="flex flex-col gap-1.5">
                <h2 className="display text-2xl">Pick a time</h2>
                <p className="text-sm text-muted">Standard hours are 7am to 7pm. Out-of-hours call-outs from 7pm to 7am are charged at double rate.</p>
              </div>
              {dayOnly(service, minutes) && <div className="rounded-md border border-line-2 p-4 text-sm text-chrome">{service.name}{addons.length ? " with your extras" : ""} takes {durationLabel(minutes).toLowerCase()}, so it’s only available in standard hours{minutes >= 600 ? ", starting between 7am and 9am" : ": starting from 7am and finishing by 7pm"}. {service.nightOk && minutes > MAX_NIGHT_MINUTES && "Remove some extras to see evening times."}</div>}
              {catalog.detailers.length > 1 && (
                <div className="flex flex-col gap-2.5">
                  <div className="text-sm font-medium text-chrome">Detailer</div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => setDetailerId(null)} aria-pressed={detailerId === null} className={`px-4 min-h-[44px] rounded-full border text-sm ${detailerId === null ? "border-ignition bg-ignition/10" : "border-line-2"}`}>First available</button>
                    {catalog.detailers.map((d) => (
                      <button key={d.id} type="button" onClick={() => setDetailerId(d.id)} aria-pressed={detailerId === d.id} className={`px-4 min-h-[44px] rounded-full border text-sm ${detailerId === d.id ? "border-ignition bg-ignition/10" : "border-line-2"}`}>{d.name}</button>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex flex-col gap-2.5">
                <div className="text-sm font-medium text-chrome">Day</div>
                <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
                  {days.map((d) => { const l = dayLabel(d); return (
                    <button key={d} type="button" onClick={() => setDate(d)} aria-pressed={date === d} className={`shrink-0 w-[68px] py-2.5 rounded-md border flex flex-col items-center ${date === d ? "border-ignition bg-ignition/10" : "border-line-2"}`}>
                      <span className="text-xs text-muted">{d === today ? "Today" : l.wd}</span><span className="font-semibold text-sm">{l.dm}</span>
                    </button>); })}
                </div>
              </div>
              {slots === null && <p className="text-sm text-muted">Checking availability…</p>}
              {slots?.length === 0 && <p className="text-sm text-muted">No free times that day{detailerId ? " for this detailer" : ""}. Try another day{detailerId ? " or “First available”" : ""}.</p>}
              {daySlots.length > 0 && (
                <div className="flex flex-col gap-2.5">
                  <div className="text-sm font-medium text-chrome flex justify-between"><span>Standard hours</span><span className="font-mono text-xs text-muted">7AM–7PM</span></div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                    {daySlots.map((s) => (
                      <button key={s.start} type="button" onClick={() => pickSlot(s)} aria-pressed={slot?.start === s.start} className={`min-h-[52px] rounded-md border flex flex-col items-center justify-center ${slot?.start === s.start ? "border-ignition bg-ignition/10" : "border-line-2 hover:border-bone"}`}>
                        <span className="font-semibold">{s.label}</span>
                        {pc?.congestion && s.offPeak && <span className="font-mono text-[9px] tracking-wider text-[#3DDC84]">NO C-CHARGE</span>}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {nightSlots.length > 0 && (
                <div className="flex flex-col gap-2.5">
                  <div className="text-sm font-medium text-chrome flex justify-between gap-3"><span>Out-of-hours call-out</span><span className="font-mono text-xs text-ignition">7PM–7AM · DOUBLE RATE</span></div>
                  {([["Evening", nightSlots.filter((s) => Number(s.label.slice(0, 2)) >= 19)], ["Early morning", nightSlots.filter((s) => Number(s.label.slice(0, 2)) < 7)]] as [string, Slot[]][]).map(([title, list]) => list.length > 0 && (
                    <div key={title} className="flex flex-col gap-1.5">
                      <div className="text-xs text-muted">{title}</div>
                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                        {list.map((s) => (
                          <button key={s.start} type="button" onClick={() => pickSlot(s)} aria-pressed={slot?.start === s.start} className={`min-h-[52px] rounded-md border border-dashed flex flex-col items-center justify-center ${slot?.start === s.start ? "border-ignition bg-ignition/10 border-solid" : "border-line-2 hover:border-bone"}`}>
                            <span className="font-semibold">{s.label}</span>
                            <span className="font-mono text-[9px] tracking-wider text-ignition">×2</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {step === 4 && (
            <>
              <h2 className="display text-2xl">Your details</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="field sm:col-span-2">Full name<input className="input" value={you.name} onChange={(e) => setYou({ ...you, name: e.target.value })} autoComplete="name" /></label>
                <label className="field">Email<input className="input" type="email" value={you.email} onChange={(e) => setYou({ ...you, email: e.target.value })} autoComplete="email" /></label>
                <label className="field">Mobile<input className="input" type="tel" value={you.phone} onChange={(e) => setYou({ ...you, phone: e.target.value })} autoComplete="tel" placeholder="07…" /></label>
              </div>
              <label className="flex gap-3 text-sm text-chrome items-start">
                <input type="checkbox" className="mt-0.5 w-5 h-5 accent-[#C9A24A] shrink-0" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                <span>I agree to the <Link href="/terms" className="underline" target="_blank">terms of service</Link>. Free changes up to 24 hours before. We work in the rain, or you can move your booking free of charge.</span>
              </label>
            </>
          )}

          {step === 5 && service && slot && q && (
            <>
              <h2 className="display text-2xl">Check and confirm</h2>
              <dl className="grid gap-x-6 gap-y-3 grid-cols-[110px_1fr] sm:grid-cols-[150px_1fr] text-[15px]">
                <dt className="text-muted">Car</dt><dd>{car.make} {car.model} · {t?.label}</dd>
                <dt className="text-muted">When</dt><dd>{when(slot.start)}{slot.outOfHours && <span className="block text-xs text-ignition">Out-of-hours call-out, double rate</span>}</dd>
                <dt className="text-muted">Where</dt><dd>{address}, {pc?.postcode}</dd>
                <dt className="text-muted">Detailer</dt><dd>{chosenDetailer?.name ?? "First available"}</dd>
                <dt className="text-muted">Contact</dt><dd className="break-words">{you.name} · {you.email} · {you.phone}</dd>
              </dl>
              <div className="rounded-md border border-line-2 p-4 flex flex-col gap-2 text-[15px]">
                {q.lines.map((l, i) => <div key={i} className="flex justify-between gap-3"><span className={l.kind === "package" ? "" : "text-chrome"}>{l.label}</span><span className="font-mono">{price(l.amount)}</span></div>)}
                <div className="flex justify-between gap-3 border-t border-line pt-2 mt-1 font-semibold text-lg"><span>Total</span><span className="font-mono text-ignition">{price(q.total)}</span></div>
              </div>
              {error && <p className="text-ignition">{error}</p>}
              <button type="button" className="btn btn-primary w-full sm:w-auto" disabled={busy} onClick={submit}>
                {busy ? "Booking you in…" : payOnline ? `Pay ${price(deposit)} deposit` : "Confirm booking"} {!busy && <Arrow />}
              </button>
              <p className="text-xs text-muted">{payOnline ? `Secure card payment by Stripe. The balance of ${price(q.total - deposit)} is paid when the job is done.` : `New customers pay a ${price(deposit)} deposit to secure their first booking, and we’ll message you with how to pay it. If you’ve booked with us before, there’s no deposit. Everything else is paid on the day, once the job is done.`}</p>
            </>
          )}

          {step < 5 && (
            <div className="flex justify-between gap-3 pt-2">
              <button type="button" className="btn btn-outline" onClick={() => setStep(step - 1)} disabled={step === 0}><Back /> Back</button>
              <button type="button" className="btn btn-primary" onClick={next} disabled={!canNext}>Continue <Arrow /></button>
            </div>
          )}
          {step === 5 && <button type="button" className="btn btn-outline self-start" onClick={() => setStep(4)}><Back /> Back</button>}
        </div>
      </div>

      <aside className="hidden lg:flex card p-6 flex-col gap-4 lg:sticky lg:top-28">
        <div className="label">Your basket</div>
        {basket}
      </aside>

      {/* Phones and tablets: total pinned to the bottom, tap to see the basket. */}
      <div className="lg:hidden fixed left-0 right-0 bottom-0 z-50 bg-ink/95 backdrop-blur border-t border-graphite">
        {basketOpen && <div className="wrap py-4 max-h-[60vh] overflow-auto border-b border-graphite">{basket}</div>}
        <button type="button" onClick={() => setBasketOpen(!basketOpen)} aria-expanded={basketOpen} className="wrap w-full flex justify-between items-center py-3 min-h-[60px]">
          <span className="text-sm text-chrome text-left">{service ? <>{service.name}{addons.length ? ` + ${addons.length} extra${addons.length > 1 ? "s" : ""}` : ""}<span className="block text-xs text-muted">{basketOpen ? "Hide basket" : "View basket"}</span></> : "Your basket is empty"}</span>
          <span className="display text-2xl text-ignition">{q ? price(q.total) : "–"}</span>
        </button>
      </div>

      {extrasOpen && service && (
        <Modal title="Add any extras?" onClose={() => { setExtrasOpen(false); if (step === 1) setStep(2); }} footer={
          <div className="flex flex-wrap justify-between items-center gap-3">
            <span className="text-sm text-chrome">{addons.length ? `${addons.length} extra${addons.length > 1 ? "s" : ""}: +${price(addons.reduce((s, a) => s + a.price, 0))}` : "No extras"}</span>
            <button type="button" className="btn btn-primary" onClick={() => { setExtrasOpen(false); if (step === 1) setStep(2); }}>{addons.length ? "Add and continue" : "Skip extras"} <Arrow /></button>
          </div>}>
          <p className="text-sm text-muted">Optional. Added to your {service.name}.</p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {[...catalog.addons].sort((x, y) => Number(!!extraStatus(service.slug, x.name)) - Number(!!extraStatus(service.slug, y.name))).map((a) => {
              const st = extraStatus(service.slug, a.name);
              const on = !st && addonIds.includes(a.id);
              return (
                <label key={a.id} className={`flex gap-3 p-3.5 rounded-md border ${st ? "border-line opacity-60 cursor-not-allowed" : on ? "border-ignition bg-ignition/10 cursor-pointer" : "border-line-2 hover:border-bone cursor-pointer"}`}>
                  <input type="checkbox" className="mt-1 accent-[#C9A24A] w-5 h-5 shrink-0" checked={on} disabled={!!st} onChange={() => setAddonIds(on ? addonIds.filter((x) => x !== a.id) : [...addonIds, a.id])} />
                  <span className="flex flex-col gap-0.5 flex-1 min-w-0"><span className="font-semibold text-[15px]">{a.name}</span><span className="text-xs text-muted">{st === "included" ? `Already included in your ${service.name}` : st === "not_needed" ? `Not needed: your ${service.name} already protects the paint` : a.description}</span></span>
                  {st ? <span className="text-xs font-bold uppercase tracking-[0.12em] text-ignition shrink-0 self-start mt-1">{st === "included" ? "Included" : "Not needed"}</span> : <span className="font-mono text-ignition shrink-0">+{price(a.price)}</span>}
                </label>
              );
            })}
          </div>
        </Modal>
      )}

      {nightAsk && service && (
        <Modal title="Out-of-hours call-out" onClose={() => setNightAsk(null)}>
          <p className="text-chrome">Bookings starting between {DAY_END - 12}pm and {DAY_START}am are emergency or out-of-hours call-outs, charged at {OUT_OF_HOURS_MULTIPLIER === 2 ? "double" : `${OUT_OF_HOURS_MULTIPLIER}×`} the standard price.</p>
          <div className="rounded-md border border-line-2 p-4 flex flex-col gap-2 text-[15px]">
            <div className="flex justify-between"><span className="text-muted">Standard price</span><span className="font-mono">{q ? price(q.lines.filter((l) => l.kind === "package" || l.kind === "extra").reduce((s, l) => s + l.amount, 0)) : "–"}</span></div>
            <div className="flex justify-between font-semibold"><span>At {nightAsk.label}</span><span className="font-mono text-ignition">{price(nightTotal(nightAsk))}</span></div>
          </div>
          <div className="flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
            <button type="button" className="btn btn-outline" onClick={() => setNightAsk(null)}>Choose a daytime slot</button>
            <button type="button" className="btn btn-primary" onClick={() => { setSlot(nightAsk); setNightAsk(null); }}>Book {nightAsk.label} at double rate</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
