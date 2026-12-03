import Link from "next/link";
import type { JobRow } from "@/lib/adminData";
import { gbp } from "@/lib/pricing";
import { fmt } from "@/lib/time";
import { Status } from "./ui";

export function JobTable({ rows, empty = "No jobs." }: { rows: JobRow[]; empty?: string }) {
  if (!rows.length) return <div className="card p-6 text-[#6B6D72]">{empty}</div>;
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-[#6B6D72] border-b border-[#e2e2dd]">
          <tr><th className="p-3 font-medium">When</th><th className="p-3 font-medium">Customer</th><th className="p-3 font-medium">Car</th><th className="p-3 font-medium">Service</th><th className="p-3 font-medium">Where</th><th className="p-3 font-medium">Detailer</th><th className="p-3 font-medium">Status</th><th className="p-3 font-medium text-right">Total</th><th className="p-3 font-medium">Paid</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b border-[#efefea] last:border-0 hover:bg-[#fafaf8]">
              <td className="p-3 whitespace-nowrap"><Link href={`/admin/jobs/${r.id}`} className="font-medium underline-offset-2 hover:underline">{fmt.day(r.startsAt)} {fmt.time(r.startsAt)}</Link></td>
              <td className="p-3"><Link href={`/admin/customers/${r.customerId}`} className="hover:underline">{r.customer}</Link></td>
              <td className="p-3 whitespace-nowrap">{r.make} {r.model}</td>
              <td className="p-3">{r.service}{r.addons.length > 0 && <span className="text-[#6B6D72]"> +{r.addons.length}</span>}</td>
              <td className="p-3 whitespace-nowrap">{r.postcode}</td>
              <td className="p-3 whitespace-nowrap">{r.detailer ?? "—"}</td>
              <td className="p-3"><Status s={r.status} /></td>
              <td className="p-3 text-right font-mono">{gbp(r.priceTotal)}</td>
              <td className="p-3 text-xs whitespace-nowrap">{r.balancePaid ? "In full" : r.depositPaid ? "Deposit" : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
