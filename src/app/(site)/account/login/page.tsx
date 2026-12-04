import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentCustomerId } from "@/lib/session";
import { LoginForm } from "@/components/account/LoginForm";
import { accountsOpen } from "@/lib/customerAuth";
import { site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = { title: "Sign in to your bookings", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Login() {
  if (await currentCustomerId()) redirect("/account");
  return (
    <div className="wrap max-w-xl py-[clamp(40px,7vw,96px)] pb-32 flex flex-col gap-6">
      <div className="label">Your account</div>
      <h1 className="display text-[clamp(34px,5vw,56px)] leading-[1.02]">See and manage<br />your bookings.</h1>
      {accountsOpen() ? (
        <>
          <p className="text-chrome text-lg">Enter the email you booked with. We’ll send you a 6-digit code, no password needed.</p>
          <LoginForm />
        </>
      ) : (
        <div className="card p-6 flex flex-col gap-4">
          <p className="text-chrome text-lg">Online accounts are opening soon. To move, cancel or check a booking, message us any time: we reply day and night.</p>
          <div className="flex flex-wrap gap-3">
            <a href={whatsappLink("Hi, it's about my booking")} className="btn btn-primary">{site.whatsapp ? "Message us on WhatsApp" : "Send us a message"}</a>
            {site.email && <a href={`mailto:${site.email}`} className="btn btn-outline">{site.email}</a>}
          </div>
        </div>
      )}
    </div>
  );
}
