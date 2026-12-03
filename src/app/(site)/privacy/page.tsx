export const metadata = { title: "Privacy" };

export default function Privacy() {
  return (
    <article className="wrap max-w-3xl py-16 pb-32 flex flex-col gap-5 text-chrome leading-relaxed [&_h2]:display [&_h2]:text-2xl [&_h2]:text-bone [&_h2]:mt-4">
      <h1 className="display text-5xl text-bone">Privacy</h1>
      <p className="text-sm text-muted">Template: have this checked before you go live.</p>
      <h2>What we collect</h2>
      <p>Your name, contact details, address, car details and booking history, so we can carry out and manage your bookings. Card payments are handled by Stripe; we never see your card number.</p>
      <h2>Location</h2>
      <p>While a detailer is on the way to you, their phone shares its location so you can follow them on your tracking page. We do not track customers.</p>
      <h2>Cookies</h2>
      <p>This site only uses cookies that are strictly necessary, such as staff log-ins. We do not use advertising or tracking cookies.</p>
      <h2>Your rights</h2>
      <p>You can ask us for a copy of your data, to correct it or to delete it at any time by messaging us.</p>
    </article>
  );
}
