"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { ADMIN_COOKIE, sign } from "@/lib/auth";
import { requireAdmin } from "@/lib/session";
import { changeAdminPassword, checkAdminPassword, setFirstAdminPassword } from "@/lib/adminPassword";
import { getDb, schema } from "@/lib/db";
import { setJobStatus } from "@/lib/jobs";
import { freeDetailers } from "@/lib/availability";
import { londonTime } from "@/lib/time";
import { upsertCustomer, confirmBooking } from "@/lib/bookings";
import { bookingCode } from "@/lib/codes";
import { depositFor, priceFor } from "@/lib/pricing";
import { lookupPostcode, normalisePostcode } from "@/lib/geo";

const pence = (v: FormDataEntryValue | null) => Math.round(Number(String(v || "0").replace(/[£,\s]/g, "")) * 100);
const str = (v: FormDataEntryValue | null) => String(v ?? "").trim();

async function startAdminSession() {
  (await cookies()).set(ADMIN_COOKIE, await sign("admin", 14), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 14 * 86400 });
}

export async function adminLogin(fd: FormData) {
  const ok = await checkAdminPassword(str(fd.get("password")));
  if (!ok) {
    await new Promise((r) => setTimeout(r, 1200)); // slows down guessing
    redirect("/admin/login?error=1");
  }
  await startAdminSession();
  redirect("/admin");
}

/** First visit only: the owner chooses the back-office password. */
export async function adminSetup(fd: FormData) {
  const pw = str(fd.get("password"));
  if (pw.length < 10) redirect("/admin/login?setup=short");
  if (pw !== str(fd.get("confirm"))) redirect("/admin/login?setup=match");
  if (!(await setFirstAdminPassword(pw))) redirect("/admin/login");
  await startAdminSession();
  redirect("/admin");
}

export async function adminChangePassword(fd: FormData) {
  await requireAdmin();
  const pw = str(fd.get("password"));
  if (process.env.ADMIN_PASSWORD) redirect("/admin/settings?pw=env");
  if (pw.length < 10 || pw !== str(fd.get("confirm"))) redirect("/admin/settings?pw=bad");
  await changeAdminPassword(pw);
  redirect("/admin/settings?pw=ok");
}

export async function adminLogout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

export async function updateJob(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const db = await getDb();
  const [b] = await db.select().from(schema.bookings).where(eq(schema.bookings.id, id));
  if (!b) return;
  const patch: Partial<typeof schema.bookings.$inferInsert> = {
    internalNotes: str(fd.get("internalNotes")) || null,
    balancePaid: fd.get("balancePaid") === "on",
    depositPaid: fd.get("depositPaid") === "on",
  };
  const detailerId = Number(fd.get("detailerId")) || null;
  const date = str(fd.get("date")), time = str(fd.get("time"));
  if (date && time) {
    const [h, m] = time.split(":").map(Number);
    const start = londonTime(date, h, m);
    if (start.getTime() !== b.startsAt.getTime()) {
      patch.startsAt = start;
      patch.endsAt = new Date(start.getTime() + (b.endsAt.getTime() - b.startsAt.getTime()));
    }
  }
  if (detailerId) patch.detailerId = detailerId;
  const total = str(fd.get("priceTotal"));
  if (total) patch.priceTotal = pence(total);
  await db.update(schema.bookings).set(patch).where(eq(schema.bookings.id, id));
  const status = str(fd.get("status"));
  if (status && status !== b.status) {
    if (status === "confirmed" && b.status === "pending_payment") await confirmBooking(b.code);
    else await setJobStatus(id, status);
  }
  revalidatePath(`/admin/jobs/${id}`);
  redirect(`/admin/jobs/${id}?saved=1`);
}

export async function createJob(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  const pc = normalisePostcode(str(fd.get("postcode")));
  if (!pc) redirect("/admin/jobs/new?error=postcode");
  const [svc] = await db.select().from(schema.services).where(eq(schema.services.id, Number(fd.get("serviceId"))));
  const size = str(fd.get("size")) || "medium";
  const [h, m] = str(fd.get("time")).split(":").map(Number);
  const start = londonTime(str(fd.get("date")), h || 9, m || 0);
  const end = new Date(start.getTime() + svc.durationMins * 60000);
  const wanted = Number(fd.get("detailerId")) || null;
  const free = await freeDetailers(start, end);
  const detailer = wanted ?? free[0]?.id ?? null;
  const customerId = await upsertCustomer(str(fd.get("name")), str(fd.get("email")) || "no-email@247detailing.local", str(fd.get("phone")));
  const [veh] = await db.insert(schema.vehicles).values({ customerId, make: str(fd.get("make")) || "Unknown", model: str(fd.get("model")) || "", size }).returning({ id: schema.vehicles.id });
  const total = str(fd.get("priceTotal")) ? pence(fd.get("priceTotal")) : priceFor(svc, size);
  const geo = await lookupPostcode(pc!);
  const [b] = await db.insert(schema.bookings).values({
    code: bookingCode(), customerId, vehicleId: veh.id, serviceId: svc.id, detailerId: detailer, startsAt: start, endsAt: end,
    address: str(fd.get("address")) || pc!, postcode: pc!, lat: geo?.lat ?? null, lng: geo?.lng ?? null, parkingNotes: str(fd.get("parkingNotes")) || null,
    priceTotal: total, depositAmount: depositFor(svc, total), depositPaid: fd.get("depositPaid") === "on", status: "confirmed", internalNotes: "Added in back office",
  }).returning({ id: schema.bookings.id });
  redirect(`/admin/jobs/${b.id}`);
}

export async function saveDetailer(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  const id = Number(fd.get("id"));
  const v = { name: str(fd.get("name")), bio: str(fd.get("bio")) || null, phone: str(fd.get("phone")) || null, pin: str(fd.get("pin")), areas: str(fd.get("areas")) || null, photoUrl: str(fd.get("photoUrl")) || null, active: fd.get("active") === "on" };
  if (!v.name || v.pin.length < 4) redirect("/admin/detailers?error=1");
  if (id) await db.update(schema.detailers).set(v).where(eq(schema.detailers.id, id));
  else await db.insert(schema.detailers).values(v);
  revalidatePath("/admin/detailers");
  redirect("/admin/detailers?saved=1");
}

export async function saveService(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  await db.update(schema.services).set({
    name: str(fd.get("name")), summary: str(fd.get("summary")), includes: str(fd.get("includes")),
    durationMins: Number(fd.get("durationMins")) || 60,
    priceSmall: pence(fd.get("priceSmall")), priceMedium: pence(fd.get("priceMedium")), priceLarge: pence(fd.get("priceLarge")), priceXl: pence(fd.get("priceXl")),
    priceStandard: pence(fd.get("priceMedium")), priceSuv: pence(fd.get("priceLarge")), priceSupercar: pence(fd.get("priceXl")),
    details: str(fd.get("details")) || null, category: str(fd.get("category")) === "detail" ? "detail" : "valet", nightOk: fd.get("nightOk") === "on",
    depositType: str(fd.get("depositType")) === "percent" ? "percent" : "flat",
    depositValue: str(fd.get("depositType")) === "percent" ? Number(fd.get("depositValue")) : pence(fd.get("depositValue")),
    featured: fd.get("featured") === "on", active: fd.get("active") === "on",
  }).where(eq(schema.services.id, Number(fd.get("id"))));
  revalidatePath("/admin/services");
  redirect("/admin/services?saved=1");
}

export async function saveAddon(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  const id = Number(fd.get("id"));
  const v = { name: str(fd.get("name")), description: str(fd.get("description")) || null, price: pence(fd.get("price")), durationMins: Number(fd.get("durationMins")) || 0, active: fd.get("active") === "on" };
  if (id) await db.update(schema.addons).set(v).where(eq(schema.addons.id, id));
  else if (v.name) await db.insert(schema.addons).values(v);
  revalidatePath("/admin/services");
  redirect("/admin/services?saved=1");
}

export async function setEnquiryStatus(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  await db.update(schema.enquiries).set({ status: str(fd.get("status")) }).where(eq(schema.enquiries.id, Number(fd.get("id"))));
  revalidatePath("/admin/enquiries");
}

export async function setMembershipStatus(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  await db.update(schema.memberships).set({ status: str(fd.get("status")) }).where(eq(schema.memberships.id, Number(fd.get("id"))));
  revalidatePath("/admin/memberships");
}

export async function saveCustomerNotes(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  const id = Number(fd.get("id"));
  await db.update(schema.customers).set({ notes: str(fd.get("notes")) || null }).where(eq(schema.customers.id, id));
  revalidatePath(`/admin/customers/${id}`);
}

export async function adminTestEmail() {
  await requireAdmin();
  const { sendEmail } = await import("@/lib/notify");
  const { site } = await import("@/lib/site");
  const ok = await sendEmail(process.env.OWNER_EMAIL || site.email, "Test email from your 247 Detailing website", "This is a test. Booking, message and membership alerts will arrive in this inbox, with a calendar invite for each booking.");
  redirect(`/admin/settings?mail=${ok ? "ok" : "fail"}`);
}
