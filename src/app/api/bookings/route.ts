import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { BookingError, confirmPayOnDay, createBooking } from "@/lib/bookings";
import { stripe, stripeEnabled } from "@/lib/stripe";
import { getDb, schema } from "@/lib/db";
import { site } from "@/lib/site";
import { fmt } from "@/lib/time";

export async function POST(req: Request) {
  try {
    const input = await req.json();
    const { booking, service } = await createBooking(input);
    if (!stripeEnabled() || booking.depositAmount <= 0) {
      await confirmPayOnDay(booking.code);
      return NextResponse.json({ url: `/book/confirmed?code=${booking.code}` });
    }
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      customer_email: input.email,
      line_items: [{ quantity: 1, price_data: { currency: "gbp", unit_amount: booking.depositAmount, product_data: { name: `Deposit: ${service.name}`, description: `${fmt.long(booking.startsAt)} · ${booking.postcode} · Booking ${booking.code}` } } }],
      metadata: { booking_code: booking.code },
      success_url: `${site.url}/book/confirmed?code=${booking.code}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${site.url}/book?cancelled=1`,
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
    });
    const db = await getDb();
    await db.update(schema.bookings).set({ stripeSessionId: session.id }).where(eq(schema.bookings.id, booking.id));
    return NextResponse.json({ url: session.url });
  } catch (e) {
    if (e instanceof BookingError) return NextResponse.json({ error: e.message }, { status: 400 });
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again or message us on WhatsApp." }, { status: 500 });
  }
}
