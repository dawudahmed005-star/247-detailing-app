import Link from "next/link";
import { requireAdmin } from "@/lib/session";
import { adminLogout } from "../actions";
import { Logo } from "@/components/Logo";

export const metadata = { title: "Back office", robots: { index: false } };

const NAV = [
  ["/admin", "Dashboard"], ["/admin/jobs", "Jobs"], ["/admin/schedule", "Schedule"], ["/admin/customers", "Customers"],
  ["/admin/memberships", "Memberships"], ["/admin/enquiries", "Enquiries"], ["/admin/detailers", "Detailers"],
  ["/admin/services", "Services & prices"], ["/admin/messages", "Messages"], ["/admin/settings", "Settings"],
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="admin flex flex-wrap">
      <aside className="w-full md:w-60 md:min-h-screen bg-[#0B0B0C] text-[#F2F1EE] p-5 flex md:flex-col gap-5 md:sticky md:top-0 md:h-screen overflow-x-auto">
        <Link href="/admin" className="flex items-center gap-2.5 shrink-0"><Logo width={72} title={null} /><span className="text-[10px] tracking-[0.4em] text-[#C9CCD1]">OFFICE</span></Link>
        <nav className="flex md:flex-col gap-1 text-[15px]">
          {NAV.map(([h, l]) => <Link key={h} href={h} className="px-3 py-2 rounded hover:bg-white/10 whitespace-nowrap">{l}</Link>)}
        </nav>
        <div className="md:mt-auto flex md:flex-col gap-2 text-sm shrink-0">
          <Link href="/" className="px-3 py-2 rounded hover:bg-white/10 whitespace-nowrap" target="_blank">View website ↗</Link>
          <form action={adminLogout}><button className="px-3 py-2 rounded hover:bg-white/10 text-[#9A9DA3]">Sign out</button></form>
        </div>
      </aside>
      <main className="flex-[1_1_600px] min-w-0 p-[clamp(16px,3vw,36px)]">{children}</main>
    </div>
  );
}
