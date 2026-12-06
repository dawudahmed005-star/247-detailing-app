import Link from "next/link";
import { site } from "@/lib/site";

export const metadata = { title: "Terms of service", description: "247 Detailing terms of service: bookings, prices, deposits, cancellations, out-of-hours call-outs, and how we look after your car." };

const UPDATED = "6 December 2026";

export default function Terms() {
  const wa = site.whatsapp ? `+${site.whatsapp.replace(/^0/, "44")}` : "";
  return (
    <article className="wrap max-w-3xl py-16 pb-32 flex flex-col gap-5 text-chrome leading-relaxed [&_h2]:display [&_h2]:text-2xl [&_h2]:text-bone [&_h2]:mt-6 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2 [&_b]:text-bone">
      <h1 className="display text-5xl text-bone">Terms of service</h1>
      <p className="text-sm text-muted">Last updated {UPDATED}</p>
      <p>These terms apply to every booking with 247 Detailing (“we”, “us”), a mobile car valeting and detailing service based in Colindale, NW9. Please read them before you book. They don’t affect your legal rights as a consumer.</p>
      <p>Questions? Email <a className="underline" href={`mailto:${site.email}`}>{site.email}</a>{wa && <> or message us on WhatsApp at {wa}</>}.</p>

      <h2>1. Booking with us</h2>
      <ul>
        <li>Your booking is confirmed when we send you a confirmation email. We may decline a booking, for example if the address is outside our area or the work isn’t something we can do safely.</li>
        <li>Please give accurate details: your car’s size, its condition, the address and any access arrangements. Prices and timings are based on what you tell us.</li>
      </ul>

      <h2>2. Prices</h2>
      <ul>
        <li>Prices depend on your car’s size, the package and any extras, and are shown in full, line by line, before you book.</li>
        <li><b>Prices are a guide for a car in typical condition.</b> Heavy soiling, pet hair, sand, mould, smoke, bodily fluids or a car in a different size group can mean extra time and materials. If so, we’ll explain why and agree any change with you before we do the extra work. If you’d rather not go ahead, we’ll complete the package you booked as far as reasonably possible at the original price.</li>
        <li>Travel is free within 20 miles of Colindale, NW9. Further away, travel is charged per extra mile, as shown when you book. If your address is in the London Congestion Charge zone during charging hours, the charge is added to your price.</li>
      </ul>

      <h2>3. Deposit and payment</h2>
      <ul>
        <li><b>First-time customers</b> pay a 20 deposit to secure their first booking. It comes off the total, it isn’t an extra charge.</li>
        <li><b>Returning customers</b> pay no deposit: everything is paid on the day.</li>
        <li>The balance is due when the job is finished, by card, bank transfer or cash.</li>
      </ul>

      <h2>4. Changes and cancellations</h2>
      <ul>
        <li>You can move or cancel your booking free of charge up to 24 hours before it starts, online from your account or by messaging us. Any deposit is refunded in full.</li>
        <li>If you cancel within 24 hours, or we can’t get to the car when we arrive (for example, it isn’t there, it’s locked with no keys left, or we can’t park or work safely), the deposit covers the time we held for you.</li>
        <li>If we have to cancel, for example because of illness, unsafe weather or equipment failure, we’ll offer the next available slot or refund any deposit in full.</li>
      </ul>

      <h2>5. Your right to cancel</h2>
      <p>As you book online or by phone, you have the legal right to cancel within 14 days of booking. If you ask us to carry out the work within those 14 days and then cancel after we’ve started, you pay only for the work done up to that point. Once the work is finished, the right to cancel ends.</p>

      <h2>6. Hours and out-of-hours call-outs</h2>
      <ul>
        <li>Our standard hours are 7am to 7pm, every day.</li>
        <li>Online booking is for start times between 7am and 7pm. Call-outs between 7pm and 7am are out-of-hours work and are arranged by WhatsApp or phone, not online.</li>
        <li>Out-of-hours prices vary with the job, the time and the distance, and are higher than our standard prices. We’ll tell you the price and agree it with you before we set off, and you don’t pay anything until you’ve agreed it.</li>
        <li>Out of hours we offer our quick packages only: <b>Exterior Valet, Interior Valet and Mini Valet</b>. Full valets, deep cleans, machine polishing and coatings need daylight and time, so they’re daytime only.</li>
      </ul>

      <h2>7. Out of hours: noise, power and neighbours</h2>
      <p>We work considerately, especially late at night and early in the morning.</p>
      <ul>
        <li><b>Low-noise working.</b> We use quiet equipment, keep vehicle doors, music and conversation to a minimum, and avoid loud high-pressure washing near homes late at night.</li>
        <li><b>Power.</b> To keep noise down we don’t run a petrol generator out of hours. Where possible, we’ll ask to plug into an outdoor socket at your property; the small amount of electricity used is provided by you, free of charge. If there’s no socket, we use our own quiet battery-powered equipment, and some steps may be adjusted.</li>
        <li><b>Permission.</b> Please make sure we’re allowed to work at the address at that time, for example under building, car park or residents’ parking rules, and let close neighbours know if you think it would help.</li>
        <li><b>If we’re asked to stop.</b> If a neighbour, building manager, security or the police ask us to stop, or it becomes unsafe (for example poor lighting or an unsafe location), we’ll stop. We’ll either finish what we can and charge only for the work done, or rebook the rest at no extra cost.</li>
      </ul>

      <h2>8. Where we work</h2>
      <ul>
        <li>In standard hours we bring our own spotless purified water and power. Please make sure there’s safe, legal space around the car (about a metre on each side) and that we can park nearby.</li>
        <li>Any parking, permit or car park fees at your address are payable by you.</li>
        <li>We work in the rain. If the weather makes the job unsafe or would spoil a coating while it cures, we’ll rebook free of charge. If you’d rather move because of the weather, we’ll rebook you free of charge too.</li>
      </ul>

      <h2>9. Before we start</h2>
      <ul>
        <li>Please remove valuables and personal items. We can’t be responsible for items left in the car.</li>
        <li>We check the car with you and may photograph existing damage before we begin.</li>
        <li>Tell us about wraps, paint protection film, resprays, touch-ups, loose trim or anything fragile. Paint that is already flaking, failing lacquer, loose trim and worn interior materials can come away during normal cleaning; we aren’t responsible for faults that were already there.</li>
      </ul>

      <h2>10. Results</h2>
      <ul>
        <li>We carry out every job with reasonable care and skill, using professional products.</li>
        <li>Results depend on your car’s condition. Some stains, smells, marks and scratches can’t be fully removed: machine polishing typically removes most light swirls, but deeper scratches and stone chips can remain.</li>
        <li>Coatings and sealants last longest when you follow the aftercare guide we give you.</li>
      </ul>

      <h2>11. If something goes wrong</h2>
      <ul>
        <li>If you’re not happy with the work, tell us within 48 hours with photos. If the work wasn’t up to standard, we’ll come back and put it right free of charge.</li>
        <li>If you believe we’ve damaged your car, tell us as soon as possible and before any repair, so we can inspect it. If we were at fault, we’ll put it right or pay the reasonable cost of repair.</li>
        <li>We aren’t liable for pre-existing faults, normal wear, or losses we couldn’t reasonably have foreseen. Nothing in these terms limits our liability for death or personal injury caused by our negligence, for fraud, or anything else that can’t be limited by law.</li>
      </ul>

      <h2>12. Memberships and gift vouchers</h2>
      <ul>
        <li>Memberships are billed monthly and can be paused or cancelled at any time before the next billing date. Unused visits don’t roll over.</li>
        <li>Gift vouchers can be used against any booking, subject to the expiry date shown on the voucher.</li>
      </ul>

      <h2>13. Photos</h2>
      <p>We may take before-and-after photos of your car for our records and to show our work online. We always hide number plates and never show you or your home. If you’d rather we didn’t share photos of your car, just tell us.</p>

      <h2>14. Your information</h2>
      <p>We use your details only to manage your bookings and contact you about them. See our <Link className="underline" href="/privacy">privacy notice</Link>.</p>

      <h2>15. Changes to these terms</h2>
      <p>We may update these terms from time to time. The version on this page when you book applies to that booking. These terms are governed by the law of England and Wales.</p>
    </article>
  );
}
