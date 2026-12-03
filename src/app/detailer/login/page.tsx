import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { and, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { DETAILER_COOKIE, sign } from "@/lib/auth";
import { Logo } from "@/components/Logo";

async function login(fd: FormData) {
  "use server";
  const pin = String(fd.get("pin") || "").trim();
  const db = await getDb();
  const [d] = await db.select().from(schema.detailers).where(and(eq(schema.detailers.pin, pin), eq(schema.detailers.active, true)));
  if (!d) redirect("/detailer/login?error=1");
  (await cookies()).set(DETAILER_COOKIE, await sign(`d:${d.id}`, 60), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 86400 });
  redirect("/detailer");
}

export default async function DetailerLogin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <form action={login} className="max-w-sm mx-auto px-6 py-20 flex flex-col gap-6">
      <Logo width={140} />
      <h1 className="display text-3xl">Detailer app</h1>
      <label className="field">Your PIN<input className="input text-2xl tracking-[0.5em] text-center" name="pin" inputMode="numeric" autoComplete="one-time-code" required autoFocus /></label>
      {error && <p className="text-ignition text-sm">That PIN didn’t work.</p>}
      <button className="btn btn-primary">Sign in</button>
    </form>
  );
}
