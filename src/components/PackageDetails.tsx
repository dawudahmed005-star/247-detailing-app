"use client";
import { useState } from "react";

/** Renders a package's full contents. Format: "# Heading" lines, "- item" lines, anything else is a note. */
export function DetailsList({ text }: { text: string }) {
  const blocks: { h?: string; items: string[]; notes: string[] }[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("# ")) blocks.push({ h: line.slice(2), items: [], notes: [] });
    else {
      if (!blocks.length) blocks.push({ items: [], notes: [] });
      const b = blocks[blocks.length - 1];
      if (line.startsWith("- ")) b.items.push(line.slice(2)); else b.notes.push(line);
    }
  }
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {blocks.map((b, i) => (
        <div key={i} className={`flex flex-col gap-2 ${b.items.length === 0 ? "sm:col-span-2" : ""}`}>
          {b.h && <div className="label !text-chrome">{b.h}</div>}
          {b.items.length > 0 && (
            <ul className="flex flex-col gap-1.5 text-[15px] text-chrome">
              {b.items.map((it) => <li key={it} className="flex gap-2.5"><span className="text-ignition shrink-0" aria-hidden>✓</span><span>{it}</span></li>)}
            </ul>
          )}
          {b.notes.map((n) => <p key={n} className="text-sm text-muted">{n}</p>)}
        </div>
      ))}
    </div>
  );
}

/** "Read more" toggle under a package. */
export function ReadMore({ details, label = "Read more: everything included" }: { details: string | null; label?: string }) {
  const [open, setOpen] = useState(false);
  if (!details) return null;
  return (
    <div className="flex flex-col gap-4">
      <button type="button" onClick={(e) => { e.stopPropagation(); setOpen(!open); }} aria-expanded={open}
        className="self-start text-sm font-semibold text-ignition inline-flex items-center gap-1.5 min-h-[36px]">
        {open ? "Show less" : label} <span aria-hidden className={`transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
      </button>
      {open && <div className="border-t border-line pt-4"><DetailsList text={details} /></div>}
    </div>
  );
}
