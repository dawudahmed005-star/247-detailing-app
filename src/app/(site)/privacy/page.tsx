import Link from "next/link";
import { site } from "@/lib/site";

export const metadata = { title: "Privacy notice", description: "How 247 Detailing collects, uses and protects your personal information." };

export default function Privacy() {
  return (
    <article className="wrap max-w-3xl py-16 pb-32 flex flex-col gap-5 text-chrome leading-relaxed [&_h2]:display [&_h2]:text-2xl [&_h2]:text-bone [&_h2]:mt-6 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2">
      <h1 className="display text-5xl text-bone">Privacy notice</h1>
      <p className="text-sm text-muted">Last updated 6 December 2026</p>
      <p>247 Detailing, based in Colindale, NW9, is responsible for the personal information you give us. Contact us at <a className="underline" href={`mailto:${site.email}`}>{site.email}</a>.</p>
      <h2>What we collect and why</h2>
      <ul>
        <li>Your name, email, phone number and address, so we can carry out your booking and keep you updated.</li>
        <li>Your car’s make, model, size, colour and registration, so we can price and prepare for the job. If you use the number plate finder, your registration is checked with a vehicle data provider to find the make and model.</li>
        <li>Your bookings, messages and any photos you send us, so we can answer your questions and look after you next time.</li>
      </ul>
      <h2>Who we share it with</h2>
      <ul>
        <li>Our detailers, only for the jobs they carry out.</li>
        <li>Services that help us run the business: website hosting, our email and calendar (Google Workspace), text messages, vehicle data lookups and, where used, card payments by Stripe. They only use your information to provide their service to us.</li>
        <li>We never sell your information or use it for advertising.</li>
      </ul>
      <h2>How long we keep it</h2>
      <p>We keep booking records for up to 6 years for our accounts, then delete them. You can ask us to delete your information sooner where we don’t need to keep it by law.</p>
      <h2>Cookies</h2>
      <p>This site only uses cookies that are strictly necessary, such as keeping you signed in to your account. We don’t use advertising or tracking cookies.</p>
      <h2>Your rights</h2>
      <p>You can ask for a copy of your information, or ask us to correct or delete it, by emailing {site.email}. If you’re unhappy with how we handle your information, you can complain to the Information Commissioner’s Office (ico.org.uk).</p>
      <p>See also our <Link className="underline" href="/terms">terms of service</Link>.</p>
    </article>
  );
}
