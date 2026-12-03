export const metadata = { title: "Detailer app", robots: { index: false } };
export default function DetailerLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-ink">{children}</div>;
}
