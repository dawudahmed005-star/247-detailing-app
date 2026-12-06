import { NextResponse } from "next/server";
import { getDb, schema } from "@/lib/db";
import { notifyOwner } from "@/lib/notify";
import { site } from "@/lib/site";

export async function POST(req: Request) {
  const f = await req.formData();
  const get = (k: string) => String(f.get(k) || "").trim().slice(0, 2000);
  const name = get("name");
  if (!name || (!get("phone") && !get("email"))) return NextResponse.json({ error: "Add your name and a phone number or email." }, { status: 400 });
  const db = await getDb();
  const [e] = await db.insert(schema.enquiries).values({ name, email: get("email") || null, phone: get("phone") || null, postcode: get("postcode").toUpperCase() || null, car: get("car") || null, service: get("service") || null, message: get("message") || null }).returning();
  const files = f.getAll("photos").filter((x): x is File => x instanceof File && x.size > 0).slice(0, 4);
  const ids: number[] = [];
  for (const file of files) {
    if (!file.type.startsWith("image/") || file.size > 6_000_000) continue;
    const data = Buffer.from(await file.arrayBuffer()).toString("base64");
    const [p] = await db.insert(schema.enquiryPhotos).values({ enquiryId: e.id, mime: file.type, data }).returning({ id: schema.enquiryPhotos.id });
    ids.push(p.id);
  }
  if (ids.length) {
    const { eq } = await import("drizzle-orm");
    await db.update(schema.enquiries).set({ photos: ids.map(String) }).where(eq(schema.enquiries.id, e.id));
  }
  await notifyOwner({ subject: `New message from ${name}`, body: `${name} · ${get("phone")} · ${get("email")}\n${get("car")} · ${get("service")} · ${get("postcode")}\n\n${get("message")}\n\n${ids.length ? `${ids.length} photo(s) attached in the back office: ` : "Back office: "}${site.url}/admin/enquiries\n\nReply to this email to answer ${name.split(" ")[0]} directly.`, replyTo: get("email") || undefined });
  return NextResponse.json({ ok: true });
}
