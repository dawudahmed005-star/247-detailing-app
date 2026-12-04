"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { CUSTOMER_COOKIE, sign } from "@/lib/auth";
import { currentCustomerId, requireCustomer } from "@/lib/session";
import { checkLoginCode, requestLoginCode } from "@/lib/customerAuth";
import { cancelByCustomer, moveByCustomer } from "@/lib/account";
import { getDb, schema } from "@/lib/db";
import { upsertVehicle } from "@/lib/bookings";
import { SIZES, vehicleType } from "@/lib/pricing";
import { stripe, stripeEnabled } from "@/lib/stripe";
import { site } from "@/lib/site";

export async function sendCode(email: string) {
  return requestLoginCode(email);
}

export async function signIn(email: string, code: string) {
  const id = await checkLoginCode(email, code);
  if (!id) return { ok: false, error: "That code isn’t right or has run out. Check it, or send a new one." };
  (await cookies()).set(CUSTOMER_COOKIE, await sign(`c:${id}`, 60), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 864e2 });
  return { ok: true };
}

export async function signOut() {
  (await cookies()).delete(CUSTOMER_COOKIE);
  redirect("/account/login");
}

export async function cancelMyBooking(code: string) {
  const id = await requireCustomer();
  const r = await cancelByCustomer(id, code);
  revalidatePath("/account");
  return r;
}

export async function moveMyBooking(code: string, start: string, detailerId: number | null) {
  const id = await requireCustomer();
  const r = await moveByCustomer(id, code, start, detailerId);
  revalidatePath("/account");
  return r;
}

export async function saveMyDetails(form: FormData) {
  const id = await requireCustomer();
  const name = String(form.get("name") || "").trim();
  const phone = String(form.get("phone") || "").trim();
  if (!name || phone.replace(/\D/g, "").length < 10) return;
  const db = await getDb();
  await db.update(schema.customers).set({ name, phone }).where(eq(schema.customers.id, id));
  revalidatePath("/account");
}

export async function addMyCar(form: FormData) {
  const id = await requireCustomer();
  const make = String(form.get("make") || "").trim(), model = String(form.get("model") || "").trim();
  const size = String(form.get("size") || "");
  if (!make || !model || !!!vehicleType(size)) return;
  await upsertVehicle(id, { make, model, size, reg: String(form.get("reg") || "") });
  revalidatePath("/account");
}

export async function removeMyCar(form: FormData) {
  const id = await requireCustomer();
  const db = await getDb();
  await db.update(schema.vehicles).set({ hidden: true }).where(and(eq(schema.vehicles.id, Number(form.get("id"))), eq(schema.vehicles.customerId, id)));
  revalidatePath("/account");
}

/** Opens Stripe's own billing page, where members change card, pause or cancel. */
export async function openBilling() {
  const id = await requireCustomer();
  const db = await getDb();
  const [c] = await db.select().from(schema.customers).where(eq(schema.customers.id, id));
  if (!stripeEnabled() || !c?.stripeCustomerId) redirect("/account?billing=unavailable");
  const s = await stripe().billingPortal.sessions.create({ customer: c.stripeCustomerId!, return_url: `${site.url}/account` });
  redirect(s.url);
}

/** Demo mode only (no Stripe): lets you try pausing and cancelling a membership. */
export async function setMyMembership(form: FormData) {
  const id = await currentCustomerId();
  if (!id || stripeEnabled()) return;
  const status = String(form.get("status"));
  if (!["active", "paused", "cancelled"].includes(status)) return;
  const db = await getDb();
  await db.update(schema.memberships).set({ status }).where(and(eq(schema.memberships.id, Number(form.get("id"))), eq(schema.memberships.customerId, id)));
  revalidatePath("/account");
}
