import { MembershipForm } from "@/components/forms/MembershipForm";

export const metadata = { title: "Join a membership" };

export default async function Join({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { plan } = await searchParams;
  return (
    <div className="wrap max-w-5xl py-[clamp(32px,6vw,80px)] pb-32 flex flex-col gap-8">
      <div className="flex flex-col gap-3"><div className="label">Memberships</div><h1 className="display text-[clamp(34px,5vw,60px)] leading-none">Always clean.<br /><span className="text-ignition">Never think about it.</span></h1></div>
      <MembershipForm initialPlan={plan || ""} />
    </div>
  );
}
