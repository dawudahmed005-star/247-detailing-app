import "server-only";
import { sql } from "drizzle-orm";
import { getDb } from "./db";
import { hashSecret, sameText } from "./auth";

/**
 * The back-office password is ADMIN_PASSWORD if you set one in your host.
 * Otherwise the owner chooses it the first time they open /admin, and only a hash of it is stored.
 */
async function stored(): Promise<string | null> {
  const db = await getDb();
  const rows = await db.execute(sql`select value from settings where key = 'admin_password'`);
  const list = (Array.isArray(rows) ? rows : (rows as unknown as { rows: { value: string }[] }).rows) as { value: string }[];
  return list[0]?.value ?? null;
}

export async function adminPasswordIsSet() {
  return !!process.env.ADMIN_PASSWORD || !!(await stored());
}

export async function checkAdminPassword(pw: string) {
  if (!pw) return false;
  if (process.env.ADMIN_PASSWORD) return sameText(pw, process.env.ADMIN_PASSWORD);
  const h = await stored();
  return !!h && sameText(await hashSecret(`admin:${pw}`), h);
}

/** Saves the first password. Refuses if one is already set, so nobody can replace yours this way. */
export async function setFirstAdminPassword(pw: string) {
  if (await adminPasswordIsSet()) return false;
  const db = await getDb();
  const h = await hashSecret(`admin:${pw}`);
  const r = await db.execute(sql`insert into settings (key, value) values ('admin_password', ${h}) on conflict (key) do nothing returning key`);
  const list = (Array.isArray(r) ? r : (r as unknown as { rows: unknown[] }).rows) as unknown[];
  return list.length === 1;
}

export async function changeAdminPassword(pw: string) {
  const db = await getDb();
  const h = await hashSecret(`admin:${pw}`);
  await db.execute(sql`insert into settings (key, value) values ('admin_password', ${h}) on conflict (key) do update set value = excluded.value, updated_at = now()`);
}
