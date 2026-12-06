import Link from "next/link";
import type { Metadata } from "next";
import { site, whatsappLink } from "@/lib/site";
import { Arrow } from "@/components/icons";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Book online, send photos for a quote or get in touch with 247 Detailing. Mobile car detailing across London, open 24/7.",
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  const email = site.email || "info@247detailing.co.uk";
  const ld = { "@context": "https://schema.org", "@type": "ContactPage", name: "Contact 247 Detailing", url: `${site.url}/contact` };
  return (
    <div className="wrap py-[clamp(40px,7vw,96px)] pb-32 flex flex-col gap-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="flex flex-col gap-4 max-w-3xl">
        <div className="label">Contact</div>
        <h1 className="display text-[clamp(38px,6vw,76px)] leading-[0.98]">Talk to us.<br /><span className="text-ignition">Any hour.</span></h1>
        <p className="text-lg text-chrome">The fastest way is to book online: you’ll see live availability and get a confirmation straight away. For anything else, pick an option below.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/book" className="card p-6 hover:border-ignition transition-colors flex flex-col gap-2"><b className="text-lg">Book online</b><span className="text-muted text-[15px]">Pick a package, time and place in two minutes.</span><span className="text-ignition text-sm font-semibold mt-auto pt-2">Book now →</span></Link>
        <Link href="/quote" className="card p-6 hover:border-ignition transition-colors flex flex-col gap-2"><b className="text-lg">Photo quote</b><span className="text-muted text-[15px]">Send photos for a firm price on correction, coating or anything unusual.</span><span className="text-ignition text-sm font-semibold mt-auto pt-2">Get a quote →</span></Link>
        <a href={`mailto:${email}`} className="card p-6 hover:border-ignition transition-colors flex flex-col gap-2"><b className="text-lg">Email</b><span className="text-muted text-[15px] break-all">{email}</span><span className="text-ignition text-sm font-semibold mt-auto pt-2">Send an email →</span></a>
        {site.whatsapp
          ? <a href={whatsappLink("Hi 247 Detailing")} className="card p-6 hover:border-ignition transition-colors flex flex-col gap-2"><b className="text-lg">WhatsApp</b><span className="text-muted text-[15px]">Message us any time.</span><span className="text-ignition text-sm font-semibold mt-auto pt-2">Open WhatsApp →</span></a>
          : <Link href="/account" className="card p-6 hover:border-ignition transition-colors flex flex-col gap-2"><b className="text-lg">Existing booking</b><span className="text-muted text-[15px]">Change, track or rebook from your account.</span><span className="text-ignition text-sm font-semibold mt-auto pt-2">My bookings →</span></Link>}
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="card p-6 flex flex-col gap-1.5"><span className="label !text-muted">Hours</span><b className="text-lg">7am to 7pm, every day</b><span className="text-muted text-[15px]">Out-of-hours and emergency call-outs 7pm to 7am: message us on WhatsApp, prices vary.</span></div>
        <div className="card p-6 flex flex-col gap-1.5"><span className="label !text-muted">Based in</span><b className="text-lg">Colindale, NW9</b><span className="text-muted text-[15px]">Fully mobile across North West London and beyond. No travel charge within 20 miles. <Link href="/areas#zone" className="text-ignition">See our zone</Link></span></div>
        {site.phone
          ? <div className="card p-6 flex flex-col gap-1.5"><span className="label !text-muted">Phone</span><a href={`tel:${site.phone.replace(/\s/g, "")}`} className="text-lg font-bold hover:text-ignition">{site.phone}</a><span className="text-muted text-[15px]">Call or text.</span></div>
          : <div className="card p-6 flex flex-col gap-1.5"><span className="label !text-muted">Business and fleet</span><b className="text-lg">Regular work</b><span className="text-muted text-[15px]">Office car parks, dealerships and company cars. <Link href="/services/fleet-and-commercial" className="text-ignition">Fleet and commercial</Link></span></div>}
      </div>
      <Link href="/book" className="btn btn-primary self-start">Book a detail <Arrow /></Link>
    </div>
  );
}
