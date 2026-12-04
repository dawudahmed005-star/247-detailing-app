import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireCustomer } from "@/lib/session";
import { changeRule, getAccount, type AccountBooking } from "@/lib/account";
import { PLANS, SIZES, price, vehicleType } from "@/lib/pricing";
import { fmt } from "@/lib/time";
import { stripeEnabled } from "@/lib/stripe";
import { whatsappLink } from "@/lib/site";
import { Arrow } from "@/components/icons";
import { Pill } from "@/components/account/Pill";
import { addMyCar, openBilling, removeMyCar, saveMyDetails, setMyMembership, signOut } from "./actions";

export const metadata: Metadata = { title: "Your bookings", robots: { index: false } };
export const dynamic = "force-dynamic";

const LIVE = ["on_the_way", "arrived", "in_progress"];
function NextCard({ b }: { b: AccountBooking }) {
  const live = LIVE.includes(b.status);
  const today = fmt.day(b.startsAt) === fmt.day(new Date());
  return (
    <article className={`card !rounded-lg p-[clamp(20px,3vw,32px)] flex flex-col gap-4 ${live ? "!border-ignition" : ""}`}>
      <div className="flex flex-wrap justify-between gap-3 items-center"><div className="label">{live ? "Happening now" : "Next booking"}</div><Pill s={b.status} /></div>
      <h2 className="display text-[clamp(26px,3.4vw,40px)] leading-[1.05]">{today ? "Today" : fmt.day(b.startsAt)}, {fmt.time(b.startsAt)}</h2>
      <p className="text-chrome text-lg">{b.service}{b.addons.length > 0 && ` + ${b.addons.map((a) => a.name).join(", ")}`} · {b.car}</p>
      <dl className="grid grid-cols-[110px_1fr] gap-x-4 gap-y-1.5 text-[15px]">
        <dt className="text-muted">Detailer</dt><dd>{b.detailer ?? "We’ll confirm"}</dd>
        <dt className="text-muted">Where</dt><dd>{b.address}, {b.postcode}</dd>
        <dt className="text-muted">To pay</dt><dd>{b.balancePaid ? "Paid in full" : `${price(b.priceTotal - b.depositAmount)} on the day (deposit ${price(b.depositAmount)} ${b.depositPaid ? "paid" : "due"})`}</dd>
        <dt className="text-muted">Reference</dt><dd className="font-mono">{b.code}</dd>
      </dl>
      <div className="flex flex-wrap gap-3">
        <Link href={`/track/${b.code}`} className={`btn ${live || today ? "btn-primary" : "btn-outline"}`}>{live ? "Track live" : "Tracking page"} <Arrow /></Link>
        <Link href={`/account/bookings/${b.code}`} className="btn btn-outline">{changeRule(b).changeable ? "Move or cancel" : "Details"}</Link>
      </div>
    </article>
  );
}

function Row({ b, past }: { b: AccountBooking; past?: boolean }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4 border-b border-line">
      <div className="flex flex-col gap-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2.5"><b>{fmt.day(b.startsAt)}, {fmt.time(b.startsAt)}</b><Pill s={b.status} /></div>
        <div className="text-muted text-[15px]">{b.service} · {b.car} · {price(b.priceTotal)}</div>
      </div>
      <div className="flex flex-wrap gap-2">
        {past ? (
          <>
            {b.status === "completed" && <Link href={`/account/receipt/${b.code}`} className="btn btn-outline !min-h-[44px] !px-4">Receipt</Link>}
            <Link href={`/book?again=${b.code}`} className="btn btn-primary !min-h-[44px] !px-4">Book again</Link>
          </>
        ) : (
          <Link href={`/account/bookings/${b.code}`} className="btn btn-outline !min-h-[44px] !px-4">Manage</Link>
        )}
      </div>
    </li>
  );
}

export default async function AccountPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const id = await requireCustomer();
  const sp = await searchParams;
  const acc = await getAccount(id);
  if (!acc) redirect("/account/login");
  const { customer, cars, upcoming, past, membership } = acc;
  const [next, ...later] = upcoming;
  const plan = membership ? PLANS.find((p) => p.id === membership.plan) : null;
  const lastDone = past.find((b) => b.status === "completed");

  return (
    <div className="wrap py-[clamp(32px,5vw,64px)] pb-32 flex flex-col gap-10">
      <div className="flex flex-wrap justify-between items-end gap-4">
        <div className="flex flex-col gap-3"><div className="label">Your account</div><h1 className="display text-[clamp(34px,5vw,60px)] leading-none">Hi {customer.name.split(" ")[0]}.</h1></div>
        <div className="flex flex-wrap gap-2.5">
          <Link href="/book" className="btn btn-primary">New booking <Arrow /></Link>
          <form action={signOut}><button className="btn btn-outline">Sign out</button></form>
        </div>
      </div>
      {sp.moved && <p className="card p-4 !border-[#2a6a46] text-[15px]">Your booking has been moved. We’ve emailed and texted you the new time.</p>}
      {sp.cancelled && <p className="card p-4 text-[15px]">Your booking has been cancelled. We’ve emailed you the details.</p>}
      {sp.billing && <p className="card p-4 text-[15px]">Online billing isn’t set up for your membership yet. <a href={whatsappLink("Hi, I'd like to change my membership")} className="underline">Message us</a> and we’ll sort it.</p>}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-start">
        <div className="flex flex-col gap-10 min-w-0">
          {next ? <NextCard b={next} /> : (
            <div className="card !rounded-lg p-8 flex flex-col gap-4">
              <h2 className="display text-3xl">Nothing booked right now.</h2>
              <p className="text-chrome">{lastDone ? `Your last detail was ${lastDone.service} on ${fmt.day(lastDone.startsAt)}.` : "Book your first detail in two minutes."}</p>
              <div className="flex flex-wrap gap-3">{lastDone && <Link href={`/book?again=${lastDone.code}`} className="btn btn-primary">Book the same again <Arrow /></Link>}<Link href="/book" className={`btn ${lastDone ? "btn-outline" : "btn-primary"}`}>New booking</Link></div>
            </div>
          )}
          {later.length > 0 && <section className="flex flex-col gap-2"><h2 className="display text-2xl">Coming up</h2><ul>{later.map((b) => <Row key={b.id} b={b} />)}</ul></section>}
          <section className="flex flex-col gap-2"><h2 className="display text-2xl">Past bookings</h2>{past.length ? <ul>{past.map((b) => <Row key={b.id} b={b} past />)}</ul> : <p className="text-muted">Your finished details will show here, with receipts.</p>}</section>
        </div>

        <aside className="flex flex-col gap-5 min-w-0">
          <section className="card p-6 flex flex-col gap-4">
            <h2 className="display text-xl">Membership</h2>
            {membership && plan ? (
              <>
                <div className="flex flex-wrap items-baseline justify-between gap-2"><b className="text-lg">{plan.name}</b><span className="text-muted">{price(membership.priceMonthly)}/month</span></div>
                <p className="text-[15px] text-chrome">{plan.summary}. Status: <b className="text-bone">{membership.status}</b>.</p>
                {stripeEnabled() ? (
                  <form action={openBilling}><button className="btn btn-outline w-full">Change card, pause or cancel</button></form>
                ) : (
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap gap-2">
                      <form action={setMyMembership} className="flex-1"><input type="hidden" name="id" value={membership.id} /><input type="hidden" name="status" value={membership.status === "active" ? "paused" : "active"} /><button className="btn btn-outline w-full">{membership.status === "active" ? "Pause" : "Resume"}</button></form>
                      <form action={setMyMembership} className="flex-1"><input type="hidden" name="id" value={membership.id} /><input type="hidden" name="status" value="cancelled" /><button className="btn btn-outline w-full">Cancel</button></form>
                    </div>
                    <p className="text-xs text-muted">Test mode: in the live system this opens Stripe’s billing page.</p>
                  </div>
                )}
              </>
            ) : (
              <>
                <p className="text-[15px] text-chrome">Keep your car right every week from {price(PLANS[0].price)} a month, with the same detailer each visit.</p>
                <Link href="/#memberships" className="btn btn-outline">See plans</Link>
              </>
            )}
          </section>

          <section className="card p-6 flex flex-col gap-4">
            <h2 className="display text-xl">My cars</h2>
            {cars.length ? (
              <ul className="flex flex-col">
                {cars.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 py-2.5 border-b border-line">
                    <div><div className="font-semibold">{c.make} {c.model}</div><div className="text-sm text-muted">{vehicleType(c.size)?.label}{c.reg ? ` · ${c.reg}` : ""}</div></div>
                    <form action={removeMyCar}><input type="hidden" name="id" value={c.id} /><button className="text-sm underline text-muted min-h-[44px]">Remove</button></form>
                  </li>
                ))}
              </ul>
            ) : <p className="text-muted text-[15px]">No cars saved.</p>}
            <details className="group">
              <summary className="cursor-pointer text-[15px] font-semibold text-ignition list-none">+ Add a car</summary>
              <form action={addMyCar} className="grid gap-3 mt-4 grid-cols-2">
                <label className="field">Make<input className="input" name="make" required /></label>
                <label className="field">Model<input className="input" name="model" required /></label>
                <label className="field col-span-2">Car type<select className="input" name="size" defaultValue="medium">{SIZES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
                <label className="field col-span-2">Registration (optional)<input className="input uppercase" name="reg" /></label>
                <button className="btn btn-outline col-span-2">Save car</button>
              </form>
            </details>
          </section>

          <section className="card p-6 flex flex-col gap-4">
            <h2 className="display text-xl">My details</h2>
            <form action={saveMyDetails} className="flex flex-col gap-3">
              <label className="field">Name<input className="input" name="name" defaultValue={customer.name} required autoComplete="name" /></label>
              <label className="field">Mobile<input className="input" name="phone" type="tel" defaultValue={customer.phone} required autoComplete="tel" /></label>
              <div className="field">Email<span className="text-bone text-base font-normal">{customer.email}</span></div>
              <button className="btn btn-outline">Save details</button>
            </form>
            <p className="text-xs text-muted">To change your email, <a href={whatsappLink("Hi, I'd like to change the email on my account")} className="underline">message us</a>.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
