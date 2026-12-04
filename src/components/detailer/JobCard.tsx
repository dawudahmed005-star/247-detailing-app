"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export type DJob = {
  id: number; code: string; status: string; when: string; day: string; service: string; addons: string; car: string;
  customer: string; phone: string; address: string; postcode: string; parking: string | null; balance: string; balancePaid: boolean; notes: string | null;
  eta: string | null;
};

const MINUTES = [5, 10, 15, 20, 30, 45, 60];

const LABEL: Record<string, string> = { confirmed: "Booked", on_the_way: "On the way", arrived: "Arrived", in_progress: "In progress", completed: "Completed", no_show: "No show" };

export function JobCard({ job }: { job: DJob }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [notes, setNotes] = useState("");
  const [paid, setPaid] = useState(job.balancePaid);
  const [custom, setCustom] = useState("");
  const [etaErr, setEtaErr] = useState("");

  async function status(s: string, extra: Record<string, unknown> = {}) {
    setBusy(true);
    await fetch(`/api/detailer/jobs/${job.id}/status`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: s, ...extra }) });
    setBusy(false);
    router.refresh();
  }

  async function eta(minutes: number) {
    setBusy(true); setEtaErr("");
    const r = await fetch(`/api/detailer/jobs/${job.id}/eta`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ minutes }) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setEtaErr(j.error || "Couldn’t send. Try again."); return; }
    setCustom("");
    router.refresh();
  }

  const etaButtons = (
    <div className="flex flex-col gap-2.5">
      <div className="text-sm font-semibold">{job.status === "on_the_way" ? "Send an update: how many minutes away?" : "On your way? Tap how many minutes away you are:"}</div>
      <div className="grid grid-cols-4 gap-2">
        {MINUTES.map((m) => <button key={m} disabled={busy} onClick={() => eta(m)} className="btn btn-outline !min-h-[52px] !px-2 text-base">{m}<span className="text-xs text-muted ml-0.5">min</span></button>)}
        <div className="flex col-span-1"><input inputMode="numeric" className="input !min-h-[52px] w-full text-center" placeholder="Other" value={custom} onChange={(e) => setCustom(e.target.value.replace(/\D/g, ""))} aria-label="Other number of minutes" /></div>
      </div>
      {custom && <button disabled={busy} onClick={() => eta(Number(custom))} className="btn btn-primary !min-h-[52px]">Send {custom} minutes</button>}
      {etaErr && <p className="text-sm text-ignition">{etaErr}</p>}
      <p className="text-xs text-muted">The customer gets a message and their booking page updates.</p>
    </div>
  );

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
      {job.status === "confirmed" && etaButtons}
      {job.status === "on_the_way" && (
        <>
          {job.eta && <p className="text-sm text-[#3DDC84]">● Sent: {job.eta}</p>}
          <button disabled={busy} onClick={() => status("arrived")} className="btn btn-primary !min-h-[60px] text-lg">I’ve arrived</button>
          {etaButtons}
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
