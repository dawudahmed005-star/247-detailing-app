import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { stripe, stripeEnabled } from "@/lib/stripe";
import { confirmBooking } from "@/lib/bookings";
import { getDb, schema } from "@/lib/db";

export async function POST(req: Request) {
  if (!stripeEnabled() || !process.env.STRIPE_WEBHOOK_SECRET) return NextResponse.json({ ok: false }, { status: 400 });
  const body = await req.text();
  let event;
  try {
    event = stripe().webhooks.constructEvent(body, req.headers.get("stripe-signature") || "", process.env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  }
  const db = await getDb();
  if (event.type === "checkout.session.completed") {
    const s = event.data.object;
    if (s.metadata?.booking_code) await confirmBooking(s.metadata.booking_code);
    if (s.metadata?.membership_id && s.subscription) {
      const [m] = await db.update(schema.memberships).set({ status: "active", stripeSubscriptionId: String(s.subscription) }).where(eq(schema.memberships.id, Number(s.metadata.membership_id))).returning();
      if (m && s.customer) await db.update(schema.customers).set({ stripeCustomerId: String(s.customer) }).where(eq(schema.customers.id, m.customerId));
    }
  }
  if (event.type === "customer.subscription.deleted") {
    await db.update(schema.memberships).set({ status: "cancelled" }).where(eq(schema.memberships.stripeSubscriptionId, event.data.object.id));
  }
  if (event.type === "customer.subscription.updated") {
    const sub = event.data.object;
    const status = sub.pause_collection ? "paused" : sub.status === "active" ? "active" : sub.status === "canceled" ? "cancelled" : null;
    if (status) await db.update(schema.memberships).set({ status }).where(eq(schema.memberships.stripeSubscriptionId, sub.id));
  }
  return NextResponse.json({ received: true });
}
