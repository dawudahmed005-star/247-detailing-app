"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { sendCode, signIn } from "@/app/(site)/account/actions";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [demo, setDemo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    setBusy(true); setError("");
    const r = await sendCode(email);
    setBusy(false);
    if (!r.ok) { setError(r.error); return; }
    setSent(true); setCode(""); setDemo(r.demoCode ?? null);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    const r = await signIn(email, code);
    if (!r.ok) { setBusy(false); setError(r.error ?? "Something went wrong."); return; }
    router.push("/account");
    router.refresh();
  }

  if (!sent) return (
    <form onSubmit={send} className="card p-6 flex flex-col gap-4">
      <label className="field">Email<input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      {error && <p className="text-ignition text-[15px]">{error}</p>}
      <button className="btn btn-primary" disabled={busy}>{busy ? "Sending…" : "Send my code"}</button>
    </form>
  );

  return (
    <form onSubmit={verify} className="card p-6 flex flex-col gap-4">
      <p className="text-chrome">If <b className="text-bone">{email}</b> has booked with us, a code is on its way. It works for 10 minutes.</p>
      {demo && <p className="text-sm text-muted border border-dashed border-line-2 rounded p-3">Test mode: email isn’t connected yet, so here’s the code: <b className="text-bone font-mono">{demo}</b></p>}
      <label className="field">6-digit code<input className="input font-mono tracking-[0.4em] text-xl" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} autoFocus /></label>
      {error && <p className="text-ignition text-[15px]">{error}</p>}
      <button className="btn btn-primary" disabled={busy || code.length !== 6}>{busy ? "Checking…" : "Sign in"}</button>
      <div className="flex flex-wrap gap-4 text-[15px]">
        <button type="button" className="underline text-chrome" onClick={() => send()}>Send a new code</button>
        <button type="button" className="underline text-chrome" onClick={() => { setSent(false); setError(""); }}>Use a different email</button>
      </div>
    </form>
  );
}
