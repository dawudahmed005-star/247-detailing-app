import Link from "next/link";
import type { Metadata } from "next";
import { site, whatsappLink } from "@/lib/site";
import { Arrow } from "@/components/icons";

export const metadata: Metadata = {
  title: "Car detailing gift vouchers",
  description: "Give a professional detail as a gift. 247 Detailing vouchers for any package or amount, redeemable at any hour across London.",
  alternates: { canonical: "/gift-vouchers" },
};

const IDEAS: [string, string][] = [
  ["Full Detail", "Our most booked package: inside and out, properly. A perfect gift for any car lover."],
  ["Enhancement", "Brings the gloss back to tired paint. Ideal for a car that’s a few years old."],
  ["Ceramic Coating", "Years of protection for a new car. A gift that lasts."],
  ["Any amount", "Pick a value and let them choose their own package and time."],
];

export default function GiftVouchers() {
  const email = site.email || "info@247detailing.co.uk";
  const mail = `mailto:${email}?subject=${encodeURIComponent("Gift voucher")}&body=${encodeURIComponent("Hi 247 Detailing,\n\nI'd like a gift voucher.\n\nPackage or amount:\nRecipient's name:\nSend it to (me or them):\n\nThanks")}`;
  return (
    <div className="wrap py-[clamp(40px,7vw,96px)] pb-32 flex flex-col gap-10">
      <div className="flex flex-col gap-4 max-w-3xl">
        <div className="label">Gift vouchers</div>
        <h1 className="display text-[clamp(38px,6vw,76px)] leading-[0.98]">Give a showroom finish.<br /><span className="text-ignition">They pick the hour.</span></h1>
        <p className="text-lg text-chrome">A professional detail is one of the best presents for anyone who loves their car. Vouchers work for any package or any amount, and they can book a slot at any time of day or night.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {IDEAS.map(([h, p]) => <div key={h} className="card p-6 flex flex-col gap-2"><b className="text-lg">{h}</b><span className="text-muted text-[15px]">{p}</span></div>)}
      </div>
      <div className="card p-[clamp(24px,4vw,44px)] flex flex-col gap-4 max-w-3xl">
        <h2 className="display text-[clamp(24px,3vw,36px)]">How to order</h2>
        <ol className="flex flex-col gap-2.5 text-[17px] text-chrome list-decimal pl-5">
          <li>Tell us the package or amount and who it’s for.</li>
          <li>We reply with payment details, then send the voucher by email, ready to print or forward.</li>
          <li>They book online and add the voucher code in the booking notes, and we take it off the bill.</li>
        </ol>
        <div className="flex flex-wrap gap-3 pt-2">
          <a href={mail} className="btn btn-primary">Order by email <Arrow /></a>
          {site.whatsapp && <a href={whatsappLink("Hi 247 Detailing, I'd like a gift voucher")} className="btn btn-outline">Order on WhatsApp</a>}
          <Link href="/compare" className="btn btn-outline">Compare packages</Link>
        </div>
      </div>
    </div>
  );
}
