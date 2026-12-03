import Link from "next/link";
import { PLANS } from "@/lib/pricing";
import { Check } from "@/components/icons";

export const metadata = { title: "Welcome", robots: { index: false } };

export default async function Welcome({ searchParams }: { searchParams: Promise<{ plan?: string; demo?: string }> }) {
  const sp = await searchParams;
  const p = PLANS.find((x) => x.id === sp.plan);
  return (
    <div className="wrap max-w-3xl py-[clamp(40px,7vw,96px)] pb-32 flex flex-col gap-5">
      <div className="w-14 h-14 rounded-full bg-ignition text-ink flex items-center justify-center"><Check size={28} /></div>
      <h1 className="display text-[clamp(34px,5vw,60px)] leading-none">Welcome to {p?.name ?? "247"}.</h1>
      <p className="text-lg text-chrome">We’ll message you shortly to set your regular day and time. You can also book your first visit now.</p>
      {sp.demo && <p className="text-sm text-muted border border-dashed border-line-2 rounded p-3">Demo mode: no payment was taken because Stripe isn’t connected yet.</p>}
      <Link href="/book?service=maintenance" className="btn btn-primary self-start">Book your first visit</Link>
    </div>
  );
}
