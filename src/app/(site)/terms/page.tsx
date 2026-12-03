export const metadata = { title: "Booking terms" };

export default function Terms() {
  return (
    <article className="wrap max-w-3xl py-16 pb-32 flex flex-col gap-5 text-chrome leading-relaxed [&_h2]:display [&_h2]:text-2xl [&_h2]:text-bone [&_h2]:mt-4">
      <h1 className="display text-5xl text-bone">Booking terms</h1>
      <p className="text-sm text-muted">Template: have these checked before you go live.</p>
      <h2>Deposits</h2>
      <p>A deposit is taken when you book: a fixed amount on Maintenance and Full Detail, 25% on Enhancement, Paint Correction and Ceramic Coating. The balance is due when the work is finished.</p>
      <h2>Changes and cancellations</h2>
      <p>You can move or cancel free of charge up to 24 hours before your slot; your deposit is refunded or moved to the new date. Inside 24 hours, or if we cannot access the car, the deposit covers the time we held for you.</p>
      <h2>On the day</h2>
      <p>Please make sure we can reach the car and tell us about height limits, permits or concierge arrangements in your booking notes. We bring our own water and power.</p>
      <h2>Memberships</h2>
      <p>Memberships are billed monthly and can be paused or cancelled at any time before the next billing date. Unused visits do not roll over.</p>
      <h2>Prices</h2>
      <p>Prices shown are for the car size you choose. If the car is much dirtier than expected or the size was chosen incorrectly, we will agree any change with you before starting.</p>
    </article>
  );
}
