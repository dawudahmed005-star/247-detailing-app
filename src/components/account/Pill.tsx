import { STATUS_LABEL } from "@/lib/jobs";

const LIVE = ["on_the_way", "arrived", "in_progress"];

export function Pill({ s }: { s: string }) {
  const tone = LIVE.includes(s) ? "bg-ignition text-ink" : s === "completed" ? "bg-[#10301f] text-[#6ee0a0]" : s === "cancelled" || s === "no_show" ? "bg-graphite text-dim" : "bg-[#1c2a3a] text-[#8cc4ff]";
  return <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold whitespace-nowrap ${tone}`}>{STATUS_LABEL[s] ?? s}</span>;
}
