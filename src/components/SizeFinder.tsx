"use client";
import { useState } from "react";
import { vehicleType } from "@/lib/pricing";
import { sizeForCar } from "@/lib/carSizes";

export type RegFound = { reg: string; make: string; model: string; colour: string; size: string | null; why: string };

const REASONS: Record<string, string> = {
  invalid: "That doesn’t look like a UK number plate. Check it and try again.",
  not_found: "We couldn’t find that plate. Check it, or type the make and model instead.",
  busy: "Too many checks just now. Type the make and model instead.",
  error: "The plate check isn’t working right now. Type the make and model instead.",
  off: "The plate check isn’t switched on yet. Type the make and model instead.",
};

/** Number plate box: looks the car up and hands back its make, model and size. */
export function RegFinder({ onFound, compact = false }: { onFound: (r: RegFound) => void; compact?: boolean }) {
  const [reg, setReg] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  async function go(e?: React.FormEvent) {
    e?.preventDefault();
    if (!reg.trim()) return;
    setBusy(true); setMsg("");
    try {
      const r = await fetch(`/api/reg?reg=${encodeURIComponent(reg)}`).then((x) => x.json());
      if (r.ok) onFound(r as RegFound);
      else setMsg(REASONS[r.reason] ?? REASONS.error);
    } catch { setMsg(REASONS.error); }
    setBusy(false);
  }
  return (
    <form onSubmit={go} className={`flex flex-col gap-2 ${compact ? "" : "card p-4"}`}>
      <span className="text-sm font-semibold">Not sure of your size? Enter your number plate</span>
      <div className="flex gap-2">
        <label className="sr-only" htmlFor="reg-finder">Number plate</label>
        <input id="reg-finder" value={reg} onChange={(e) => setReg(e.target.value.toUpperCase())} placeholder="AB12 CDE" autoComplete="off" maxLength={10}
          className="input flex-1 min-w-0 uppercase font-mono tracking-widest text-lg !bg-[#F7D117] !text-black !border-[#F7D117] placeholder:!text-black/40" />
        <button type="submit" className="btn btn-primary shrink-0" disabled={busy}>{busy ? "Checking…" : "Find my car"}</button>
      </div>
      {msg && <p className="text-sm text-chrome" role="status">{msg}</p>}
    </form>
  );
}

/** What size a make and model is, in words. */
export function sizeLine(make: string, model: string, known?: string | null) {
  const m = known ? { size: known as "small" | "medium" | "large" | "xl", why: "" } : sizeForCar(make, model);
  if (!m) return null;
  const t = vehicleType(m.size);
  const label = t?.label ?? m.size;
  return { size: m.size, label, a: /^[AEIOU]/i.test(label) ? "an" : "a", note: m.why === "estate" ? " (estates go up a size)" : m.why === "van" ? " (vans are priced as extra large)" : "" };
}

/** Stand-alone checker for the prices page: plate (if switched on) or make and model, then the answer. */
export function SizeChecker({ regEnabled }: { regEnabled: boolean }) {
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [found, setFound] = useState<RegFound | null>(null);
  const s = found ? (found.size ? sizeLine(found.make, found.model, found.size) : null) : sizeLine(make, model);
  const name = found ? `${found.make} ${found.model}` : `${make} ${model}`.trim();
  return (
    <div className="card p-5 flex flex-col gap-4 max-w-2xl">
      {regEnabled && <RegFinder compact onFound={(r) => { setFound(r); setMake(r.make); setModel(r.model); }} />}
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold">{regEnabled ? "Or type your make and model" : "Type your make and model and we’ll tell you which size to pick"}</span>
        <div className="grid grid-cols-2 gap-3">
          <label className="field">Make<input className="input" value={make} onChange={(e) => { setMake(e.target.value); setFound(null); }} placeholder="BMW" autoComplete="off" /></label>
          <label className="field">Model<input className="input" value={model} onChange={(e) => { setModel(e.target.value); setFound(null); }} placeholder="X5" autoComplete="off" /></label>
        </div>
      </div>
      <div role="status" aria-live="polite">
        {s ? <p className="text-base"><b>{name}</b> is {s.a} <b className="text-ignition">{s.label}</b>{s.note}. <a href={`/book?size=${s.size}`} className="underline">Book with this size</a></p>
          : make.trim() && model.trim().length > 1 ? <p className="text-sm text-chrome">We don’t have that model listed yet. Pick the closest size above, or message us a photo.</p>
          : null}
      </div>
    </div>
  );
}
