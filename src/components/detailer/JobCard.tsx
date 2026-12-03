"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export type DJob = {
  id: number; code: string; status: string; when: string; day: string; service: string; addons: string; car: string;
  customer: string; phone: string; address: string; postcode: string; parking: string | null; balance: string; balancePaid: boolean; notes: string | null;
};

const LABEL: Record<string, string> = { confirmed: "Booked", on_the_way: "On the way", arrived: "Arrived", in_progress: "In progress", completed: "Completed", no_show: "No show" };

export function JobCard({ job }: { job: DJob }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [geoError, setGeoError] = useState("");
  const [notes, setNotes] = useState("");
  const [paid, setPaid] = useState(job.balancePaid);
  const watch = useRef<number | null>(null);
  const last = useRef(0);

  async function status(s: string, extra: Record<string, unknown> = {}) {
    setBusy(true);
    await fetch(`/api/detailer/jobs/${job.id}/status`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: s, ...extra }) });
    setBusy(false);
    router.refresh();
  }

  function startSharing() {
    if (!("geolocation" in navigator)) { setGeoError("This phone can’t share location."); return; }
    setGeoError("");
    watch.current = navigator.geolocation.watchPosition(
      async (pos) => {
        setSharing(true);
        if (Date.now() - last.current < 12000) return;
        last.current = Date.now();
        const r = await fetch(`/api/detailer/jobs/${job.id}/location`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lat: pos.coords.latitude, lng: pos.coords.longitude }) });
        const j = await r.json().catch(() => ({}));
        if (j.stop) stopSharing();
      },
      (err) => setGeoError(err.code === 1 ? "Location is blocked. Allow location for this site in your phone settings." : "Couldn’t get your location."),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 },
    );
  }
  function stopSharing() {
    if (watch.current != null) navigator.geolocation.clearWatch(watch.current);
    watch.current = null; setSharing(false);
  }
  useEffect(() => {
    if (job.status === "on_the_way") startSharing(); else stopSharing();
    return stopSharing;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job.status]);

  const maps = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${job.address}, ${job.postcode}`)}`;
  return (
    <article className={`card p-5 flex flex-col gap-4 ${job.status === "on_the_way" || job.status === "arrived" || job.status === "in_progress" ? "!border-ignition" : ""}`}>
      <div className="flex justify-between items-start gap-3">
        <div><div className="font-mono text-sm text-ignition">{job.day} · {job.when}</div><div className="display text-xl mt-1">{job.service}</div>{job.addons && <div className="text-sm text-chrome">+ {job.addons}</div>}</div>
        <span className="font-mono text-[11px] tracking-wider uppercase border border-line-2 rounded px-2 py-1 whitespace-nowrap">{LABEL[job.status] ?? job.status}</span>
      </div>
      <div className="flex flex-col gap-1 text-[15px]">
        <div className="font-semibold">{job.customer} · {job.car}</div>
        <div className="text-chrome">{job.address}, {job.postcode}</div>
        {job.parking && <div className="text-sm text-muted bg-graphite rounded p-2.5">{job.parking}</div>}
        <div className="text-sm text-muted">Balance to collect: {job.balance}{job.balancePaid ? " (paid)" : ""}</div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <a href={`tel:${job.phone}`} className="btn btn-outline !min-h-[48px]">Call</a>
        <a href={maps} target="_blank" rel="noopener" className="btn btn-outline !min-h-[48px]">Directions</a>
      </div>
      {job.status === "confirmed" && <button disabled={busy} onClick={() => status("on_the_way")} className="btn btn-primary !min-h-[60px] text-lg">I’m on my way</button>}
      {job.status === "on_the_way" && (
        <>
          <p className={`text-sm ${sharing ? "text-[#3DDC84]" : "text-muted"}`}>{sharing ? "● Sharing your location with the customer" : "Starting location sharing…"}</p>
          {geoError && <p className="text-sm text-ignition">{geoError}</p>}
          <button disabled={busy} onClick={() => status("arrived")} className="btn btn-primary !min-h-[60px] text-lg">I’ve arrived</button>
        </>
      )}
      {job.status === "arrived" && <button disabled={busy} onClick={() => status("in_progress")} className="btn btn-primary !min-h-[60px] text-lg">Start the detail</button>}
      {job.status === "in_progress" && (
        <div className="flex flex-col gap-3">
          <label className="field">Notes for the customer record<textarea className="input" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Products used, paint condition, anything to check next time" /></label>
          <label className="flex gap-3 items-center text-[15px]"><input type="checkbox" className="w-6 h-6 accent-[#FF4D17]" checked={paid} onChange={(e) => setPaid(e.target.checked)} />Balance of {job.balance} collected</label>
          <button disabled={busy} onClick={() => status("completed", { completionNotes: notes, balancePaid: paid })} className="btn btn-primary !min-h-[60px] text-lg">Job done</button>
        </div>
      )}
      {(job.status === "confirmed" || job.status === "on_the_way") && <button disabled={busy} onClick={() => confirm("Mark as no show?") && status("no_show")} className="text-sm text-muted underline self-start">Customer not there</button>}
    </article>
  );
}
