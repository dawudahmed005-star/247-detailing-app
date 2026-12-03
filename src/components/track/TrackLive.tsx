"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const LiveMap = dynamic(() => import("./LiveMap").then((m) => m.LiveMap), { ssr: false, loading: () => <div className="h-[min(56vh,460px)] rounded-lg bg-graphite border border-line" /> });

type T = { status: string; location: { lat: number; lng: number; at: string } | null; eta: number | null; destination: { lat: number; lng: number } | null };

const STAGES = [
  ["confirmed", "Booked"],
  ["on_the_way", "On the way"],
  ["arrived", "Arrived"],
  ["in_progress", "Detailing"],
  ["completed", "Done"],
] as const;

export function TrackLive({ code, initial, startLabel, detailerName }: { code: string; initial: T; startLabel: string; detailerName: string }) {
  const [t, setT] = useState<T>(initial);
  useEffect(() => {
    if (["completed", "cancelled"].includes(t.status)) return;
    const id = setInterval(() => fetch(`/api/track/${code}`, { cache: "no-store" }).then((r) => r.json()).then(setT).catch(() => {}), 10000);
    return () => clearInterval(id);
  }, [code, t.status]);

  const idx = STAGES.findIndex(([s]) => s === t.status);
  const headline =
    t.status === "pending_payment" ? "Waiting for your deposit" :
    t.status === "confirmed" ? `Booked for ${startLabel}` :
    t.status === "on_the_way" ? (t.eta != null ? `${t.eta} min away` : `${detailerName} is on the way`) :
    t.status === "arrived" ? `${detailerName} has arrived` :
    t.status === "in_progress" ? "Your car is being detailed" :
    t.status === "completed" ? "All done. Enjoy the drive." :
    t.status === "cancelled" ? "This booking was cancelled" : "Booking update";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="label">{t.status === "on_the_way" ? "Live" : "Status"}</div>
        <h1 className="display text-[clamp(34px,5vw,60px)] leading-none" aria-live="polite">{headline}</h1>
        {t.status === "on_the_way" && t.location && <p className="text-sm text-muted">Location updated {new Date(t.location.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}. This page refreshes by itself.</p>}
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
      {["confirmed", "on_the_way", "arrived", "in_progress"].includes(t.status) && (
        <LiveMap destination={t.destination} detailer={t.status === "on_the_way" ? t.location : null} />
      )}
      {t.status === "confirmed" && <p className="text-sm text-muted">The map goes live as soon as {detailerName} sets off. We’ll text you too.</p>}
    </div>
  );
}
