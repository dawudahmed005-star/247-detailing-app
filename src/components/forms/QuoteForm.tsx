"use client";
import { useState } from "react";
import { Arrow, Check } from "../icons";

async function shrink(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((res) => c.toBlob((b) => res(b || file), "image/jpeg", 0.82));
  } catch { return file; }
}

export function QuoteForm({ services }: { services: string[] }) {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending"); setError("");
    const fd = new FormData(e.currentTarget);
    const photos = fd.getAll("photos").filter((x): x is File => x instanceof File && x.size > 0);
    fd.delete("photos");
    for (const p of photos.slice(0, 4)) fd.append("photos", await shrink(p), p.name.replace(/\.\w+$/, ".jpg"));
    const r = await fetch("/api/enquiries", { method: "POST", body: fd });
    if (r.ok) setState("done"); else { setError((await r.json()).error || "Something went wrong."); setState("idle"); }
  }
  if (state === "done") return (
    <div className="card p-8 flex flex-col gap-3"><div className="w-12 h-12 rounded-full bg-ignition text-ink flex items-center justify-center"><Check size={24} /></div><h2 className="display text-3xl">Got it.</h2><p className="text-chrome">We’ll reply with a firm price, usually within the hour, day or night.</p></div>
  );
  return (
    <form onSubmit={submit} className="card p-[clamp(20px,3vw,36px)] grid gap-4 sm:grid-cols-2">
      <label className="field">Name<input className="input" name="name" required autoComplete="name" /></label>
      <label className="field">Mobile<input className="input" name="phone" type="tel" autoComplete="tel" /></label>
      <label className="field">Email<input className="input" name="email" type="email" autoComplete="email" /></label>
      <label className="field">Postcode<input className="input uppercase" name="postcode" autoComplete="postal-code" /></label>
      <label className="field">Car make and model<input className="input" name="car" placeholder="e.g. Porsche 911 GT3" /></label>
      <label className="field">What do you need?<select className="input" name="service" defaultValue="Paint Correction">{services.map((s) => <option key={s}>{s}</option>)}<option>Membership</option><option>Something else</option></select></label>
      <label className="field sm:col-span-2">Photos of the paint or problem areas (up to 4)
        <input className="input !py-3" name="photos" type="file" accept="image/*" multiple />
      </label>
      <label className="field sm:col-span-2">Anything else?<textarea className="input" name="message" rows={4} placeholder="Swirls on the bonnet, a scratch on the rear quarter, when you’d like it done…" /></label>
      {error && <p className="text-ignition sm:col-span-2">{error}</p>}
      <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted">Daylight photos at an angle show swirls best.</p>
        <button className="btn btn-primary" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Get my quote"} <Arrow /></button>
      </div>
    </form>
  );
}
