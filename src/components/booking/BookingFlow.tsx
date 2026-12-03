"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { SIZES, depositFor, durationLabel, gbp, priceFor } from "@/lib/pricing";
import { Arrow, Back, Check } from "../icons";

type Catalog = {
  services: { id: number; slug: string; name: string; summary: string; includes: string; durationMins: number; priceStandard: number; priceSuv: number; priceSupercar: number; depositType: string; depositValue: number; featured: boolean }[];
  addons: { id: number; name: string; description: string | null; price: number; durationMins: number }[];
  detailers: { id: number; name: string; bio: string | null; photoUrl: string | null; areas: string | null }[];
};
type Slot = { start: string; label: string; offPeak: boolean; detailerIds: number[] };
type PcInfo = { postcode: string; covered: boolean; congestion: boolean };

const STEPS = ["Car", "Package", "Extras", "Where", "When", "You", "Pay"];

function addDays(d: string, n: number) {
  const [y, m, dd] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, dd + n)).toISOString().slice(0, 10);
}
function dayLabel(d: string) {
  const dt = new Date(d + "T12:00:00Z");
  return { wd: dt.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" }), dm: dt.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }) };
}

export type Prefill = {
  you?: { name: string; email: string; phone: string }; again?: boolean; size?: string;
  car?: { make: string; model: string; colour: string; reg: string }; serviceId?: number; addonIds?: number[];
  postcode?: string; address?: string; parking?: string; detailerId?: number | null;
};

export function BookingFlow({ catalog, initialService, initialSize, today, prefill }: { catalog: Catalog; initialService?: string; initialSize?: string; today: string; prefill?: Prefill }) {
  const [step, setStep] = useState(0);
  const [size, setSize] = useState(prefill?.size ?? (SIZES.some((s) => s.id === initialSize) ? initialSize! : ""));
  const [car, setCar] = useState(prefill?.car ?? { make: "", model: "", colour: "", reg: "" });
  const [serviceId, setServiceId] = useState<number | null>(prefill?.serviceId ?? catalog.services.find((s) => s.slug === initialService)?.id ?? null);
  const [addonIds, setAddonIds] = useState<number[]>(prefill?.addonIds ?? []);
  const [pcInput, setPcInput] = useState(prefill?.postcode ?? "");
  const [pc, setPc] = useState<PcInfo | null>(null);
  const [pcError, setPcError] = useState("");
  const [address, setAddress] = useState(prefill?.address ?? "");
  const [parking, setParking] = useState(prefill?.parking ?? "");
  const [detailerId, setDetailerId] = useState<number | null>(prefill?.detailerId ?? null);
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [you, setYou] = useState(prefill?.you ?? { name: "", email: "", phone: "" });
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const autoAdvanced = useRef(false);

  const service = catalog.services.find((s) => s.id === serviceId) || null;
  const addons = catalog.addons.filter((a) => addonIds.includes(a.id));
  const total = service && size ? priceFor(service, size) + addons.reduce((s, a) => s + a.price, 0) : 0;
  const deposit = service ? depositFor(service, total) : 0;
  const days = useMemo(() => Array.from({ length: 21 }, (_, i) => addDays(today, i)), [today]);

  useEffect(() => {
    if (step !== 4 || !serviceId) return;
    let live = true;
    setSlots(null);
    const q = new URLSearchParams({ date, serviceId: String(serviceId), addons: addonIds.join(","), ...(detailerId ? { detailerId: String(detailerId) } : {}) });
    fetch(`/api/slots?${q}`).then((r) => r.json()).then((j) => {
      if (!live) return;
      // Late at night today may have no slots left: move on to tomorrow once, rather than show an empty day.
      if (!(j.slots || []).length && date === today && !autoAdvanced.current) { autoAdvanced.current = true; setDate(addDays(today, 1)); return; }
      setSlots(j.slots || []);
    }).catch(() => live && setSlots([]));
    return () => { live = false; };
  }, [step, date, serviceId, addonIds, detailerId, today]);

  useEffect(() => { setSlot(null); }, [date, detailerId, serviceId, addonIds]);
  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [step]);

  async function checkPostcode(value = pcInput) {
    setPcError("");
    const r = await fetch("/api/postcode", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ postcode: value }) });
    const j = await r.json();
    if (!j.ok) { setPc(null); setPcError(j.error); return false; }
    setPc(j);
    setPcInput(j.postcode);
    return !!j.covered;
  }

  // "Book again": check the saved postcode, then jump straight to picking a time.
  useEffect(() => {
    if (!prefill?.again || !prefill.postcode) return;
    checkPostcode(prefill.postcode).then((ok) => { if (ok && prefill.serviceId) setStep(4); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function pay() {
    setBusy(true); setError("");
    try {
      const r = await fetch("/api/bookings", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ size, ...car, serviceId, addonIds, postcode: pc?.postcode, address, parkingNotes: parking, start: slot?.start, detailerId, ...you }),
      });
      const j = await r.json();
      if (!r.ok) { setError(j.error || "Something went wrong."); setBusy(false); return; }
      window.location.href = j.url;
    } catch {
      setError("Couldn’t reach the booking system. Check your connection and try again."); setBusy(false);
    }
  }

  const canNext = [
    !!size && car.make.trim() && car.model.trim(),
    !!service,
    true,
    !!pc?.covered && address.trim().length > 3,
    !!slot,
    you.name.trim() && /^\S+@\S+\.\S+$/.test(you.email) && you.phone.replace(/\D/g, "").length >= 10 && agree,
    true,
  ][step];

  const chosenDetailer = catalog.detailers.find((d) => d.id === (detailerId ?? slot?.detailerIds[0]));

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px] items-start">
      <div className="flex flex-col gap-6 min-w-0">
        <ol className="flex flex-wrap gap-1.5" aria-label="Booking steps">
          {STEPS.map((s, i) => (
            <li key={s}>
              <button type="button" disabled={i > step} onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined}
                className={`px-3 min-h-[36px] rounded-full text-[13px] font-medium border ${i === step ? "bg-ignition text-ink border-ignition" : i < step ? "border-line-2 text-bone" : "border-line text-dim"}`}>
                {i + 1}. {s}
              </button>
            </li>
          ))}
        </ol>

        <div className="card p-[clamp(20px,3vw,32px)] flex flex-col gap-6">
          {step === 0 && (
            <>
              <h2 className="display text-2xl">What are we detailing?</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                {SIZES.map((s) => (
                  <button key={s.id} type="button" onClick={() => setSize(s.id)} aria-pressed={size === s.id}
                    className={`text-left p-4 rounded-md border min-h-[72px] ${size === s.id ? "border-ignition bg-ignition/10" : "border-line-2 hover:border-bone"}`}>
                    <div className="font-semibold">{s.label}</div>
                  </button>
                ))}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="field">Make<input className="input" value={car.make} onChange={(e) => setCar({ ...car, make: e.target.value })} placeholder="e.g. Porsche" autoComplete="off" /></label>
                <label className="field">Model<input className="input" value={car.model} onChange={(e) => setCar({ ...car, model: e.target.value })} placeholder="e.g. 911 GT3" autoComplete="off" /></label>
                <label className="field">Colour (optional)<input className="input" value={car.colour} onChange={(e) => setCar({ ...car, colour: e.target.value })} /></label>
                <label className="field">Registration (optional)<input className="input uppercase" value={car.reg} onChange={(e) => setCar({ ...car, reg: e.target.value })} /></label>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <h2 className="display text-2xl">Choose your package</h2>
              <div className="grid gap-3">
                {catalog.services.map((s) => (
                  <button key={s.id} type="button" onClick={() => setServiceId(s.id)} aria-pressed={serviceId === s.id}
                    className={`text-left p-5 rounded-md border flex flex-wrap gap-4 justify-between ${serviceId === s.id ? "border-ignition bg-ignition/10" : "border-line-2 hover:border-bone"}`}>
                    <div className="flex flex-col gap-1.5 min-w-0 flex-[1_1_300px]">
                      <div className="flex items-center gap-2.5 flex-wrap"><span className="display text-xl">{s.name}</span>{s.featured && <span className="font-mono text-[10px] tracking-widest bg-ignition text-ink px-1.5 py-0.5 rounded-sm">MOST BOOKED</span>}<span className="font-mono text-xs text-muted">{durationLabel(s.durationMins)}</span></div>
                      <div className="text-sm text-muted">{s.summary}</div>
                      <div className="text-sm text-chrome">{s.includes.split("\n").join(" · ")}</div>
                    </div>
                    <div className="text-right"><div className="display text-2xl text-ignition">{gbp(priceFor(s, size))}</div><div className="text-xs text-muted">{gbp(depositFor(s, priceFor(s, size)))} deposit</div></div>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="display text-2xl">Any extras?</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {catalog.addons.map((a) => {
                  const on = addonIds.includes(a.id);
                  return (
                    <label key={a.id} className={`flex gap-3 p-4 rounded-md border cursor-pointer ${on ? "border-ignition bg-ignition/10" : "border-line-2 hover:border-bone"}`}>
                      <input type="checkbox" className="mt-1 accent-[#FF4D17] w-5 h-5" checked={on} onChange={() => setAddonIds(on ? addonIds.filter((x) => x !== a.id) : [...addonIds, a.id])} />
                      <span className="flex flex-col gap-1 flex-1"><span className="font-semibold">{a.name}</span><span className="text-sm text-muted">{a.description}</span></span>
                      <span className="font-mono text-ignition">+{gbp(a.price)}</span>
                    </label>
                  );
                })}
              </div>
              <p className="text-sm text-muted">Not sure? Skip this, and your detailer can add extras on the day.</p>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="display text-2xl">Where’s the car?</h2>
              <div className="flex flex-wrap gap-3 items-end">
                <label className="field flex-1 min-w-[200px]">Postcode<input className="input uppercase" value={pcInput} onChange={(e) => { setPcInput(e.target.value); setPc(null); }} onKeyDown={(e) => e.key === "Enter" && checkPostcode()} placeholder="W1K 2AB" autoComplete="postal-code" /></label>
                <button type="button" className="btn btn-outline" onClick={() => checkPostcode()} disabled={pcInput.trim().length < 5}>Check</button>
              </div>
              {pcError && <p className="text-ignition text-sm">{pcError}</p>}
              {pc && !pc.covered && <p className="text-sm text-chrome">{pc.postcode} is outside our usual area. <Link href="/quote" className="underline">Send a quote request</Link> and we’ll see what we can do.</p>}
              {pc?.covered && (
                <>
                  <p className="text-sm text-[#3DDC84] flex items-center gap-2"><Check /> We cover {pc.postcode}.{pc.congestion && " It may be in the Congestion Charge zone: off-peak slots are marked on the next step."}</p>
                  <label className="field">Address or where it’s parked<input className="input" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House number and street, or car park name" autoComplete="street-address" /></label>
                  <label className="field">Parking and access notes (optional)<textarea className="input" rows={3} value={parking} onChange={(e) => setParking(e.target.value)} placeholder="Underground car park level -2, height limit 2.0 m, ask concierge for the key…" /></label>
                </>
              )}
            </>
          )}

          {step === 4 && (
            <>
              <h2 className="display text-2xl">When, and who?</h2>
              <div className="flex flex-col gap-2.5">
                <div className="text-sm font-medium text-chrome">Detailer</div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setDetailerId(null)} aria-pressed={detailerId === null} className={`px-4 min-h-[44px] rounded-full border text-sm ${detailerId === null ? "border-ignition bg-ignition/10" : "border-line-2"}`}>First available</button>
                  {catalog.detailers.map((d) => (
                    <button key={d.id} type="button" onClick={() => setDetailerId(d.id)} aria-pressed={detailerId === d.id} className={`px-4 min-h-[44px] rounded-full border text-sm ${detailerId === d.id ? "border-ignition bg-ignition/10" : "border-line-2"}`}>{d.name}</button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-2.5">
                <div className="text-sm font-medium text-chrome">Day</div>
                <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
                  {days.map((d) => { const l = dayLabel(d); return (
                    <button key={d} type="button" onClick={() => setDate(d)} aria-pressed={date === d} className={`shrink-0 w-[68px] py-2.5 rounded-md border flex flex-col items-center ${date === d ? "border-ignition bg-ignition/10" : "border-line-2"}`}>
                      <span className="text-xs text-muted">{d === today ? "Today" : l.wd}</span><span className="font-semibold text-sm">{l.dm}</span>
                    </button>); })}
                </div>
              </div>
              <div className="flex flex-col gap-2.5">
                <div className="text-sm font-medium text-chrome">Start time</div>
                {slots === null && <p className="text-sm text-muted">Checking availability…</p>}
                {slots?.length === 0 && <p className="text-sm text-muted">No free slots that day{detailerId ? " for this detailer" : ""}. Try another day{detailerId ? " or “First available”" : ""}.</p>}
                {slots && slots.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                    {slots.map((s) => (
                      <button key={s.start} type="button" onClick={() => setSlot(s)} aria-pressed={slot?.start === s.start} className={`min-h-[52px] rounded-md border flex flex-col items-center justify-center ${slot?.start === s.start ? "border-ignition bg-ignition/10" : "border-line-2 hover:border-bone"}`}>
                        <span className="font-semibold">{s.label}</span>
                        {pc?.congestion && s.offPeak && <span className="font-mono text-[9px] tracking-wider text-[#3DDC84]">OFF-PEAK</span>}
                      </button>
                    ))}
                  </div>
                )}
                {pc?.congestion && <p className="text-xs text-muted">Off-peak slots finish outside Congestion Charge hours (7am–6pm weekdays, noon–6pm weekends).</p>}
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <h2 className="display text-2xl">Your details</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="field sm:col-span-2">Full name<input className="input" value={you.name} onChange={(e) => setYou({ ...you, name: e.target.value })} autoComplete="name" /></label>
                <label className="field">Email<input className="input" type="email" value={you.email} onChange={(e) => setYou({ ...you, email: e.target.value })} autoComplete="email" /></label>
                <label className="field">Mobile<input className="input" type="tel" value={you.phone} onChange={(e) => setYou({ ...you, phone: e.target.value })} autoComplete="tel" placeholder="07…" /></label>
              </div>
              <label className="flex gap-3 text-sm text-chrome items-start">
                <input type="checkbox" className="mt-0.5 w-5 h-5 accent-[#FF4D17]" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                <span>I agree to the <Link href="/terms" className="underline" target="_blank">booking terms</Link>: free changes up to 24 hours before; inside 24 hours the deposit covers the slot.</span>
              </label>
            </>
          )}

          {step === 6 && service && slot && (
            <>
              <h2 className="display text-2xl">Check and pay your deposit</h2>
              <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[160px_1fr] text-[15px]">
                <dt className="text-muted">Car</dt><dd>{car.make} {car.model} · {SIZES.find((s) => s.id === size)?.short}</dd>
                <dt className="text-muted">Package</dt><dd>{service.name}{addons.length > 0 && ` + ${addons.map((a) => a.name).join(", ")}`}</dd>
                <dt className="text-muted">When</dt><dd>{new Date(slot.start).toLocaleString("en-GB", { timeZone: "Europe/London", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}</dd>
                <dt className="text-muted">Where</dt><dd>{address}, {pc?.postcode}</dd>
                <dt className="text-muted">Detailer</dt><dd>{chosenDetailer?.name ?? "First available"}</dd>
                <dt className="text-muted">Contact</dt><dd>{you.name} · {you.email} · {you.phone}</dd>
              </dl>
              {error && <p className="text-ignition">{error}</p>}
              <button type="button" className="btn btn-primary w-full sm:w-auto" disabled={busy} onClick={pay}>{busy ? "Securing your slot…" : `Pay ${gbp(deposit, { decimals: false })} deposit`} {!busy && <Arrow />}</button>
              <p className="text-xs text-muted">Secure card payment by Stripe, including Apple Pay and Google Pay. The balance of {gbp(total - deposit)} is paid when the job is done.</p>
            </>
          )}

          {step < 6 && (
            <div className="flex justify-between gap-3 pt-2">
              <button type="button" className="btn btn-outline" onClick={() => setStep(step - 1)} disabled={step === 0}><Back /> Back</button>
              <button type="button" className="btn btn-primary" onClick={() => setStep(step + 1)} disabled={!canNext}>Continue <Arrow /></button>
            </div>
          )}
          {step === 6 && <button type="button" className="btn btn-outline self-start" onClick={() => setStep(5)}><Back /> Back</button>}
        </div>
      </div>

      <aside className="card p-6 flex flex-col gap-4 lg:sticky lg:top-28">
        <div className="label">Your booking</div>
        {!service ? <p className="text-sm text-muted">Choose your car and package to see your price.</p> : (
          <>
            <div className="flex justify-between gap-3"><span>{service.name}</span><span className="font-mono">{size ? gbp(priceFor(service, size)) : "–"}</span></div>
            {addons.map((a) => <div key={a.id} className="flex justify-between gap-3 text-sm text-chrome"><span>{a.name}</span><span className="font-mono">+{gbp(a.price)}</span></div>)}
            <div className="border-t border-line pt-3 flex justify-between gap-3 font-semibold"><span>Total</span><span className="font-mono">{size ? gbp(total) : "–"}</span></div>
            {size && <div className="flex justify-between gap-3 text-ignition"><span>Deposit today</span><span className="font-mono">{gbp(deposit)}</span></div>}
            {slot && <div className="text-sm text-chrome border-t border-line pt-3">{new Date(slot.start).toLocaleString("en-GB", { timeZone: "Europe/London", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}{pc && ` · ${pc.postcode}`}</div>}
          </>
        )}
        <div className="text-xs text-muted border-t border-line pt-3">Need something different? <Link href="/quote" className="underline">Get a photo quote</Link></div>
      </aside>
    </div>
  );
}
