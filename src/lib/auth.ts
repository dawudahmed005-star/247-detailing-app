// Signed cookies for the back office and detailer app (HMAC-SHA256, Web Crypto so it also runs in middleware).
const enc = new TextEncoder();

/** The live site must have its own AUTH_SECRET: without one, nobody can sign in (rather than everyone sharing a known key). */
function secret() {
  const s = process.env.AUTH_SECRET;
  if (s && s.length >= 16) return s;
  if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET is not set (or shorter than 16 characters). Add it in your host's environment variables.");
  return "dev-secret-change-me";
}

async function key() {
  return crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

function b64(buf: ArrayBuffer) {
  return btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function sign(value: string, maxAgeDays = 30) {
  const exp = Date.now() + maxAgeDays * 864e5;
  const payload = `${value}.${exp}`;
  const sig = await crypto.subtle.sign("HMAC", await key(), enc.encode(payload));
  return `${payload}.${b64(sig)}`;
}

export async function verify(token: string | undefined | null): Promise<string | null> {
  if (!token) return null;
  try { secret(); } catch { return null; }
  const i = token.lastIndexOf(".");
  if (i < 0) return null;
  const payload = token.slice(0, i);
  const expected = b64(await crypto.subtle.sign("HMAC", await key(), enc.encode(payload)));
  if (expected !== token.slice(i + 1)) return null;
  const j = payload.lastIndexOf(".");
  if (Number(payload.slice(j + 1)) < Date.now()) return null;
  return payload.slice(0, j);
}

export const ADMIN_COOKIE = "247_admin";
export const DETAILER_COOKIE = "247_detailer";
export const CUSTOMER_COOKIE = "247_customer";

/** SHA-256 of a value with the app secret, for storing one-time codes. */
export async function hashSecret(value: string) {
  return b64(await crypto.subtle.digest("SHA-256", enc.encode(`${secret()}:${value}`)));
}
