// Signed cookies for the back office, detailer app and customer accounts (HMAC-SHA256 with Web Crypto).
// The signing key is AUTH_SECRET if you set one; otherwise the app makes a random key once and keeps it in the database,
// so the live site always has its own secret without anyone having to create one.
import "server-only";
import { sql } from "drizzle-orm";
import { getDb } from "./db";
export { ADMIN_COOKIE, CUSTOMER_COOKIE, DETAILER_COOKIE } from "./cookieNames";

const enc = new TextEncoder();
const g = globalThis as unknown as { __secret?: Promise<string> };

function b64(buf: ArrayBuffer) {
  return btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function loadSecret(): Promise<string> {
  const env = process.env.AUTH_SECRET;
  if (env && env.length >= 16) return env;
  const db = await getDb();
  const fresh = b64(crypto.getRandomValues(new Uint8Array(32)).buffer as ArrayBuffer);
  await db.execute(sql`insert into settings (key, value) values ('auth_secret', ${fresh}) on conflict (key) do nothing`);
  const rows = await db.execute(sql`select value from settings where key = 'auth_secret'`);
  const list = (Array.isArray(rows) ? rows : (rows as unknown as { rows: { value: string }[] }).rows) as { value: string }[];
  const v = list[0]?.value;
  if (!v) throw new Error("Could not load the signing key");
  return v;
}

function secret() {
  if (!g.__secret) g.__secret = loadSecret().catch((e) => { g.__secret = undefined; throw e; });
  return g.__secret;
}

async function key() {
  return crypto.subtle.importKey("raw", enc.encode(await secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export async function sign(value: string, maxAgeDays = 30) {
  const exp = Date.now() + maxAgeDays * 864e5;
  const payload = `${value}.${exp}`;
  const sig = await crypto.subtle.sign("HMAC", await key(), enc.encode(payload));
  return `${payload}.${b64(sig)}`;
}

export async function verify(token: string | undefined | null): Promise<string | null> {
  if (!token) return null;
  const i = token.lastIndexOf(".");
  if (i < 0) return null;
  const payload = token.slice(0, i);
  let expected: string;
  try { expected = b64(await crypto.subtle.sign("HMAC", await key(), enc.encode(payload))); } catch { return null; }
  if (expected !== token.slice(i + 1)) return null;
  const j = payload.lastIndexOf(".");
  if (Number(payload.slice(j + 1)) < Date.now()) return null;
  return payload.slice(0, j);
}

/** SHA-256 of a value with the app secret, for storing one-time codes and the back-office password. */
export async function hashSecret(value: string) {
  return b64(await crypto.subtle.digest("SHA-256", enc.encode(`${await secret()}:${value}`)));
}

/** Compares two strings without leaking how much of them matched. */
export function sameText(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
