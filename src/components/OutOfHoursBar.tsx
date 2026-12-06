"use client";
import { useEffect, useState } from "react";
import { whatsappLink } from "@/lib/site";
import { Chat } from "./icons";

const KEY = "ooh-bar-closed";

/** A slim notice at the top of every page: 7pm to 7am call-outs are arranged on WhatsApp, as prices vary. */
export function OutOfHoursBar() {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    try { if (sessionStorage.getItem(KEY)) setOpen(false); } catch { /* storage can be blocked */ }
  }, []);
  if (!open) return null;
  const close = () => {
    setOpen(false);
    try { sessionStorage.setItem(KEY, "1"); } catch { /* ignore */ }
  };
  return (
    <div className="bg-panel border-b border-line text-sm">
      <div className="wrap py-2.5 flex items-center gap-3">
        <span className="font-mono text-[11px] tracking-[0.14em] text-ignition shrink-0 hidden sm:inline">7PM–7AM</span>
        <p className="flex-1 min-w-0 text-chrome leading-snug">
          <span className="sm:hidden font-semibold text-bone">7pm–7am: </span>
          Out-of-hours call-outs are arranged on WhatsApp, as prices vary.{" "}
          <a href={whatsappLink("Hi 247 Detailing, I'd like an out-of-hours booking (7pm to 7am).")} target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-semibold text-ignition underline underline-offset-4 whitespace-nowrap">
            <Chat size={15} /> Message us
          </a>
        </p>
        <button type="button" onClick={close} aria-label="Close notice" className="shrink-0 w-8 h-8 -mr-1 grid place-items-center rounded-md text-muted hover:text-bone">✕</button>
      </div>
    </div>
  );
}
