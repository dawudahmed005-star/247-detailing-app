import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { getDb, schema } from "@/lib/db";
import { ADMIN_COOKIE, verify } from "@/lib/auth";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if ((await verify((await cookies()).get(ADMIN_COOKIE)?.value)) !== "admin") return new Response("Forbidden", { status: 403 });
  const db = await getDb();
  const [p] = await db.select().from(schema.enquiryPhotos).where(eq(schema.enquiryPhotos.id, Number((await params).id)));
  if (!p) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(p.data, "base64"), { headers: { "Content-Type": p.mime, "Cache-Control": "private, max-age=86400" } });
}
