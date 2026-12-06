"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { cancelMyBooking, moveMyBooking } from "@/app/(site)/account/actions";

type Slot = { start: string; label: string; offPeak: boolean; outOfHours?: boolean; detailerIds: number[] };

function addDays(d: string, n: number) {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, day + n)).toISOString().slice(0, 10);
}
const dayLabel = (d: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "short" }).format(new Date(d + "T12:00:00Z"));

export function ManageBooking(p: { code: string; canMove: boolean; free: boolean; deposit: string; serviceId: number; addonIds: number[]; detailerId: number | null; detailers: { id: number; name: string }[]; today: string; outOfHours: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<"" | "move" | "cancel">("");
  const [date, setDate] = useState(p.today);
  const [det, setDet] = useState<number | null>(p.detailerId);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const days = useMemo(() => Array.from({ length: 28 }, (_, i) => addDays(p.today, i)), [p.today]);

  useEffect(() => {
    if (mode !== "move") return;
    let live = true;
    setSlots(null); setSlot(null);
    const q = new URLSearchParams({ date, serviceId: String(p.serviceId), addons: p.addonIds.join(","), exclude: p.code, ...(det ? { detailerId: String(det) } : {}) });
    fetch(`/api/slots?${q}`).then((r) => r.json()).then((j) => live && setSlots(((j.slots || []) as Slot[]).filter((s) => !!s.outOfHours === p.outOfHours))).catch(() => live && setSlots([]));
    return () => { live = false; };
  }, [mode, date, det, p.serviceId, p.addonIds, p.code]);

  async function move() {
    if (!slot) return;
    setBusy(true); setError("");
    const r = await moveMyBooking(p.code, slot.start, det);
    if (!r.ok) { setBusy(false); setError(r.error); return; }
    router.push("/account?moved=1"); router.refresh();
  }
  async function cancel() {
    setBusy(true); setError("");
    const r = await cancelMyBooking(p.code);
    if (!r.ok) { setBusy(false); setError(r.error); return; }
    router.push("/account?cancelled=1"); router.refresh();
  }

  return (
    <section className="card p-6 flex flex-col gap-5">
      <h2 className="display text-2xl">Change this booking</h2>
      <p className="text-[15px] text-chrome">{p.free ? `You can move or cancel for free until 24 hours before. If you cancel, your ${p.deposit} deposit is refunded.` : `It’s less than 24 hours to go, so this can’t be moved online. If you cancel now, the ${p.deposit} deposit covers the slot we held for you.`}</p>
      <div className="flex flex-wrap gap-3">
        {p.canMove && <button type="button" className={`btn ${mode === "move" ? "btn-primary" : "btn-outline"}`} onClick={() => setMode(mode === "move" ? "" : "move")}>Move to another time</button>}
        <button type="button" className="btn btn-outline" onClick={() => setMode(mode === "cancel" ? "" : "cancel")}>Cancel booking</button>
      </div>

      {mode === "move" && (
        <div className="flex flex-col gap-4">
          {p.detailers.length > 1 && <div className="flex flex-wrap gap-2" role="group" aria-label="Detailer">
            {[{ id: 0, name: "Any detailer" }, ...p.detailers].map((d) => (
              <button key={d.id} type="button" aria-pressed={(det ?? 0) === d.id} onClick={() => setDet(d.id || null)}
                className={`px-4 min-h-[44px] rounded-full border text-[15px] ${(det ?? 0) === d.id ? "bg-bone text-ink border-bone" : "border-line-2"}`}>{d.name}</button>
            ))}
          </div>}
          <div className="flex gap-2 overflow-x-auto pb-1 snap-x" role="group" aria-label="Day">
            {days.map((d, i) => (
              <button key={d} type="button" aria-pressed={date === d} onClick={() => setDate(d)}
                className={`snap-start shrink-0 w-[68px] py-2.5 rounded-md border flex flex-col items-center ${date === d ? "border-ignition bg-ignition/10" : "border-line-2"}`}>
                <span className="text-xs text-muted">{i === 0 ? "Today" : dayLabel(d)}</span><b className="text-lg">{Number(d.slice(8))}</b>
              </button>
            ))}
          </div>
          <p className="text-sm text-muted">{p.outOfHours ? "Out-of-hours bookings are moved on WhatsApp, as the price varies." : "Showing times from 7am to 7pm. For a time between 7pm and 7am, message us on WhatsApp."}</p>
          {slots === null ? <p className="text-muted">Finding free times…</p> : slots.length === 0 ? <p className="text-muted">No free times that day. Try another.</p> : (
            <div className="grid gap-2 grid-cols-[repeat(auto-fill,minmax(92px,1fr))]">
              {slots.map((s) => (
                <button key={s.start} type="button" aria-pressed={slot?.start === s.start} onClick={() => setSlot(s)}
                  className={`min-h-[48px] rounded border font-semibold flex flex-col items-center justify-center ${slot?.start === s.start ? "bg-ignition text-ink border-ignition" : "border-line-2"}`}>
                  {s.label}{s.offPeak && <span className={`text-[10px] tracking-wider ${slot?.start === s.start ? "" : "text-[#3ddc84]"}`}>OFF-PEAK</span>}
                </button>
              ))}
            </div>
          )}
          <button type="button" className="btn btn-primary self-start" disabled={!slot || busy} onClick={move}>{busy ? "Moving…" : slot ? `Move to ${slot.label}` : "Pick a time"}</button>
        </div>
      )}

      {mode === "cancel" && (
        <div className="flex flex-col gap-3 border-t border-line pt-5">
          <p className="text-chrome">Are you sure? {p.free ? `We’ll refund your ${p.deposit} deposit.` : `Your ${p.deposit} deposit won’t be refunded.`}</p>
          <div className="flex flex-wrap gap-3"><button type="button" className="btn btn-primary" disabled={busy} onClick={cancel}>{busy ? "Cancelling…" : "Yes, cancel it"}</button><button type="button" className="btn btn-outline" onClick={() => setMode("")}>Keep my booking</button></div>
        </div>
      )}
      {error && <p className="text-ignition">{error}</p>}
    </section>
  );
}
