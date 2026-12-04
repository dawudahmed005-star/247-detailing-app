"use client";
import { useState } from "react";
import { PLANS, SIZES, price } from "@/lib/pricing";
import { Arrow } from "../icons";

export function MembershipForm({ initialPlan }: { initialPlan: string }) {
  const [plan, setPlan] = useState(PLANS.some((p) => p.id === initialPlan) ? initialPlan : "fortnightly");
  const [f, setF] = useState({ name: "", email: "", phone: "", postcode: "", make: "", model: "", size: "hatchback" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  async function go(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    const r = await fetch("/api/memberships", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan, ...f }) });
    const j = await r.json();
    if (!r.ok) { setError(j.error); setBusy(false); return; }
    window.location.href = j.url;
  }
  const p = PLANS.find((x) => x.id === plan)!;
  return (
    <form onSubmit={go} className="flex flex-col gap-6">
      <div className="grid gap-3 sm:grid-cols-3">
        {PLANS.map((x) => (
          <button type="button" key={x.id} onClick={() => setPlan(x.id)} aria-pressed={plan === x.id} className={`text-left p-5 rounded-md border flex flex-col gap-1 ${plan === x.id ? "border-ignition bg-ignition/10" : "border-line-2"}`}>
            <span className="display text-xl">{x.name}</span><span className="text-sm text-muted">{x.summary}</span><span className="font-mono text-ignition">{price(x.price)}/month</span>
          </button>
        ))}
      </div>
      <div className="card p-6 grid gap-4 sm:grid-cols-2">
        <label className="field">Full name<input className="input" value={f.name} onChange={set("name")} required autoComplete="name" /></label>
        <label className="field">Mobile<input className="input" type="tel" value={f.phone} onChange={set("phone")} required autoComplete="tel" /></label>
        <label className="field">Email<input className="input" type="email" value={f.email} onChange={set("email")} required autoComplete="email" /></label>
        <label className="field">Postcode where the car lives<input className="input uppercase" value={f.postcode} onChange={set("postcode")} required autoComplete="postal-code" /></label>
        <label className="field">Make<input className="input" value={f.make} onChange={set("make")} required /></label>
        <label className="field">Model<input className="input" value={f.model} onChange={set("model")} required /></label>
        <label className="field sm:col-span-2">Car type<select className="input" value={f.size} onChange={set("size")}>{SIZES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
      </div>
      {error && <p className="text-ignition">{error}</p>}
      <div className="flex flex-wrap items-center gap-4">
        <button className="btn btn-primary" disabled={busy}>{busy ? "Setting up…" : `Start ${p.name} · ${price(p.price)}/month`} {!busy && <Arrow />}</button>
        <span className="text-sm text-muted">Billed monthly. Pause or cancel any time.</span>
      </div>
    </form>
  );
}
