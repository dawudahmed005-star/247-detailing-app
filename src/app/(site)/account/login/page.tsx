import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentCustomerId } from "@/lib/session";
import { LoginForm } from "@/components/account/LoginForm";

export const metadata: Metadata = { title: "Sign in to your bookings", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Login() {
  if (await currentCustomerId()) redirect("/account");
  return (
    <div className="wrap max-w-xl py-[clamp(40px,7vw,96px)] pb-32 flex flex-col gap-6">
      <div className="label">Your account</div>
      <h1 className="display text-[clamp(34px,5vw,56px)] leading-[1.02]">See and manage<br />your bookings.</h1>
      <p className="text-chrome text-lg">Enter the email you booked with. We’ll send you a 6-digit code, no password needed.</p>
      <LoginForm />
    </div>
  );
}
