export const metadata = { title: "Booking terms" };

export default function Terms() {
  return (
    <article className="wrap max-w-3xl py-16 pb-32 flex flex-col gap-5 text-chrome leading-relaxed [&_h2]:display [&_h2]:text-2xl [&_h2]:text-bone [&_h2]:mt-4">
      <h1 className="display text-5xl text-bone">Booking terms</h1>
      <p className="text-sm text-muted">Template: have these checked before relying on them.</p>
      <h2>Prices</h2>
      <p>Prices are set by your car type and the package and extras you choose, and are shown in full before you book. If the car type was chosen incorrectly, or the car is much dirtier than expected, we will agree any change with you before starting.</p>
      <h2>Hours and out-of-hours call-outs</h2>
      <p>Our standard hours are 7am to 7pm, every day. Bookings that start between 7pm and 7am are out-of-hours call-outs and are charged at double the standard price for the package and extras. Ceramic coating, paint correction and other jobs longer than four hours can only be booked to start from 7am and finish by 7pm.</p>
      <h2>Travel and the Congestion Charge</h2>
      <p>We are based in Colindale, NW9. There is no travel charge within 20 miles. Beyond 20 miles, travel is charged per mile for the distance over 20 miles, as shown when you book. For addresses inside the central London Congestion Charge zone, the daily charge is added to jobs that take place during charging hours.</p>
      <h2>Payment</h2>
      <p>A deposit of £20 secures your booking and comes off your total. The balance is paid on the day once the work is finished.</p>
      <h2>Changes and cancellations</h2>
      <p>You can move or cancel free of charge up to 24 hours before your booking. Inside 24 hours, or if we cannot access the car when we arrive, we may charge for the time we held for you.</p>
      <h2>Weather</h2>
      <p>We work in the rain. If you would rather move your booking because of the weather, we will reschedule it free of charge.</p>
      <h2>On the day</h2>
      <p>Please make sure we can reach the car and tell us about height limits, permits or access arrangements in your booking notes. We bring our own water and power. Your detailer will message you with how many minutes away they are.</p>
      <h2>Memberships</h2>
      <p>Memberships are billed monthly and can be paused or cancelled at any time before the next billing date. Unused visits do not roll over.</p>
    </article>
  );
}
