import { OutOfHoursBar } from "@/components/OutOfHoursBar";
import { SiteFooter, SiteHeader, StickyBookBar } from "@/components/SiteChrome";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <OutOfHoursBar />
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <StickyBookBar />
    </div>
  );
}
