import Link from "next/link";
import { STATUS_LABEL } from "@/lib/jobs";

const TONE: Record<string, string> = {
  pending_payment: "bg-[#FFF4D6] text-[#7A5600]", confirmed: "bg-[#E7F0FF] text-[#1D4ED8]", on_the_way: "bg-[#FFE9E1] text-[#B43A0E]",
  arrived: "bg-[#FFE9E1] text-[#B43A0E]", in_progress: "bg-[#FFE9E1] text-[#B43A0E]", completed: "bg-[#E4F6EA] text-[#17733A]",
  cancelled: "bg-[#EEEEEC] text-[#55575D]", no_show: "bg-[#EEEEEC] text-[#55575D]",
};

export function Status({ s }: { s: string }) {
  return <span className={`inline-block px-2 py-0.5 rounded text-xs font-semibold whitespace-nowrap ${TONE[s] ?? "bg-[#EEE]"}`}>{STATUS_LABEL[s] ?? s}</span>;
}

export function PageHead({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div><h1 className="text-[28px] font-semibold tracking-tight">{title}</h1>{sub && <p className="text-[#6B6D72] mt-1">{sub}</p>}</div>
      {action}
    </div>
  );
}

export function Stat({ label, value, note, href }: { label: string; value: string; note?: string; href?: string }) {
  const inner = (
    <div className="card p-5 flex flex-col gap-1 h-full">
      <div className="text-sm text-[#6B6D72]">{label}</div>
      <div className="text-[28px] font-semibold tracking-tight">{value}</div>
      {note && <div className="text-xs text-[#6B6D72]">{note}</div>}
    </div>
  );
  return href ? <Link href={href} className="hover:opacity-80">{inner}</Link> : inner;
}

export function Saved({ show }: { show?: string }) {
  return show ? <div className="mb-4 rounded bg-[#E4F6EA] text-[#17733A] px-4 py-2.5 text-sm font-medium">Saved.</div> : null;
}
