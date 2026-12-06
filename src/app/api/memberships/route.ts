import { gbp } from "@/lib/pricing";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { upsertCustomer, upsertVehicle } from "@/lib/bookings";
import { PLANS, SIZES, vehicleType } from "@/lib/pricing";
import { isCovered, normalisePostcode } from "@/lib/geo";
import { stripe, stripeEnabled } from "@/lib/stripe";
import { site } from "@/lib/site";
import { notify, notifyOwner } from "@/lib/notify";

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const plan = PLANS.find((p) => p.id === b.plan);
  const pc = normalisePostcode(b.postcode || "");
  if (!plan) return NextResponse.json({ error: "Choose a plan." }, { status: 400 });
  if (!b.name?.trim() || !/^\S+@\S+\.\S+$/.test(b.email || "") || String(b.phone || "").replace(/\D/g, "").length < 10) return NextResponse.json({ error: "Check your name, email and phone number." }, { status: 400 });
  if (!pc || !isCovered(pc)) return NextResponse.json({ error: "Enter a postcode in our area." }, { status: 400 });
  if (!!!vehicleType(b.size) || !b.make?.trim() || !b.model?.trim()) return NextResponse.json({ error: "Tell us about your car." }, { status: 400 });
  const db = await getDb();
  const customerId = await upsertCustomer(b.name.trim(), b.email.trim(), b.phone.trim());
  const veh = await upsertVehicle(customerId, { make: b.make, model: b.model, size: b.size });
  const [m] = await db.insert(schema.memberships).values({ customerId, vehicleId: veh.id, plan: plan.id, priceMonthly: plan.price, postcode: pc }).returning();
  await notifyOwner({ subject: `New membership: ${plan.name} for ${b.name.trim()}`, body: `${b.name.trim()} · ${b.phone} · ${b.email}\n${b.make} ${b.model} (${vehicleType(b.size)?.label}) · ${pc}\nPlan: ${plan.name}, ${gbp(plan.price)} a month.\n\nGet in touch to set their regular slot.`, replyTo: b.email });
  if (!stripeEnabled()) {
    await db.update(schema.memberships).set({ status: "active" }).where(eq(schema.memberships.id, m.id));
    await notify({ email: b.email, phone: b.phone, subject: `Welcome to 247 ${plan.name}`, body: `Hi ${b.name.split(" ")[0]}, welcome to 247 Detailing ${plan.name}. We'll be in touch to set your regular slot.` });
    return NextResponse.json({ url: `/memberships/welcome?plan=${plan.id}&demo=1` });
  }
  const session = await stripe().checkout.sessions.create({
    mode: "subscription",
    customer_email: b.email,
    line_items: [{ quantity: 1, price_data: { currency: "gbp", unit_amount: plan.price, recurring: { interval: "month" }, product_data: { name: `247 Detailing ${plan.name}` } } }],
    metadata: { membership_id: String(m.id) },
    subscription_data: { metadata: { membership_id: String(m.id) } },
    success_url: `${site.url}/memberships/welcome?plan=${plan.id}`,
    cancel_url: `${site.url}/memberships/join?plan=${plan.id}`,
  });
  return NextResponse.json({ url: session.url });
}
