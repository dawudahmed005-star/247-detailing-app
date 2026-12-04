"use client";
import { useEffect, useState } from "react";

type T = { status: string; etaMinutes: number | null; etaAt: string | null };

const STAGES = [
  ["confirmed", "Booked"],
  ["on_the_way", "On the way"],
  ["arrived", "Arrived"],
  ["in_progress", "Cleaning"],
  ["completed", "Done"],
] as const;

const hhmm = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit" });

export function TrackLive({ code, initial, startLabel, detailerName }: { code: string; initial: T; startLabel: string; detailerName: string }) {
  const [t, setT] = useState<T>(initial);
  const [, tick] = useState(0);
  useEffect(() => {
    if (["completed", "cancelled", "no_show"].includes(t.status)) return;
    const id = setInterval(() => { fetch(`/api/track/${code}`, { cache: "no-store" }).then((r) => r.json()).then(setT).catch(() => {}); tick((n) => n + 1); }, 20000);
    return () => clearInterval(id);
  }, [code, t.status]);

  const idx = STAGES.findIndex(([s]) => s === t.status);
  // Count down from the detailer's last message.
  const left = t.etaMinutes != null && t.etaAt ? Math.max(1, Math.round(t.etaMinutes - (Date.now() - new Date(t.etaAt).getTime()) / 60000)) : null;
  const headline =
    t.status === "pending_payment" ? "Waiting for your deposit" :
    t.status === "confirmed" ? `Booked for ${startLabel}` :
    t.status === "on_the_way" ? (left != null ? `About ${left} minute${left === 1 ? "" : "s"} away` : `${detailerName} is on the way`) :
    t.status === "arrived" ? `${detailerName} has arrived` :
    t.status === "in_progress" ? "Your car is being cleaned" :
    t.status === "completed" ? "All done. Enjoy the drive." :
    t.status === "cancelled" ? "This booking was cancelled" : "Booking update";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="label">{t.status === "on_the_way" ? "On the way" : "Your booking"}</div>
        <h1 className="display text-[clamp(34px,5vw,60px)] leading-none" aria-live="polite">{headline}</h1>
        {t.status === "on_the_way" && t.etaAt && <p className="text-sm text-muted">{detailerName} said {t.etaMinutes} minutes at {hhmm(t.etaAt)}. This page updates by itself.</p>}
        {t.status === "confirmed" && <p className="text-sm text-muted">{detailerName} will message you with how many minutes away they are when they set off.</p>}
      </div>
      {idx >= 0 && (
        <ol className="grid grid-cols-5 gap-1.5" aria-label="Progress">
          {STAGES.map(([s, l], i) => (
            <li key={s} className="flex flex-col gap-2">
              <div className={`h-1.5 rounded ${i <= idx ? "bg-ignition" : "bg-line"}`} />
              <span className={`text-xs sm:text-sm ${i <= idx ? "text-bone" : "text-dim"}`}>{l}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
