import "server-only";
import { and, desc, eq, gt, sql } from "drizzle-orm";
import { getDb, schema } from "./db";
import { hashSecret } from "./auth";
import { notify } from "./notify";

const CODE_MINUTES = 10;
const MAX_CODES_PER_HOUR = 5;
const MAX_ATTEMPTS = 5;

/** With no email service connected, the code is shown on screen so you can test. Never in production unless DEMO_LOGIN=1. */
export function emailReady() {
  return !!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export function demoLoginAllowed() {
  return !emailReady() && (process.env.NODE_ENV !== "production" || process.env.DEMO_LOGIN === "1");
}

/** Sign-in codes go by email, so accounts open once email is connected (or in test mode). */
export function accountsOpen() {
  return emailReady() || demoLoginAllowed();
}

export function normaliseEmail(email: string) {
  return email.trim().toLowerCase();
}

async function customerByEmail(email: string) {
  const db = await getDb();
  const [c] = await db.select().from(schema.customers).where(sql`lower(${schema.customers.email}) = ${email}`).orderBy(desc(schema.customers.id)).limit(1);
  return c ?? null;
}

/**
 * Sends a 6-digit sign-in code if the email belongs to a customer.
 * The answer is the same whether or not it does, so the form can't be used to find out who our customers are.
 */
export async function requestLoginCode(rawEmail: string): Promise<{ ok: true; demoCode?: string } | { ok: false; error: string }> {
  const email = normaliseEmail(rawEmail);
  if (!/^\S+@\S+\.\S+$/.test(email)) return { ok: false, error: "Enter the email you booked with." };
  const db = await getDb();
  const [recent] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.loginCodes)
    .where(and(sql`lower(${schema.loginCodes.email}) = ${email}`, gt(schema.loginCodes.createdAt, new Date(Date.now() - 3600e3))));
  if ((recent?.n ?? 0) >= MAX_CODES_PER_HOUR) return { ok: false, error: "Too many codes requested. Try again in an hour, or message us." };

  const customer = await customerByEmail(email);
  if (!customer) return { ok: true };

  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000;
  const code = String(n).padStart(6, "0");
  await db.insert(schema.loginCodes).values({ email, codeHash: await hashSecret(`${email}:${code}`), expiresAt: new Date(Date.now() + CODE_MINUTES * 60000) });
  await notify({
    email: customer.email,
    subject: `Your 247 Detailing sign-in code: ${code}`,
    body: `Your sign-in code is ${code}. It works for ${CODE_MINUTES} minutes.\n\nIf you didn't ask for this, you can ignore this email.`,
    logBody: "Sign-in code sent (the code itself isn't stored).",
  });
  return demoLoginAllowed() ? { ok: true, demoCode: code } : { ok: true };
}

/** Checks a code and returns the customer id if it's right. Each code works once, for 10 minutes, with 5 tries. */
export async function checkLoginCode(rawEmail: string, rawCode: string): Promise<number | null> {
  const email = normaliseEmail(rawEmail);
  const code = rawCode.replace(/\D/g, "");
  if (code.length !== 6) return null;
  const db = await getDb();
  const [row] = await db.select().from(schema.loginCodes)
    .where(and(sql`lower(${schema.loginCodes.email}) = ${email}`, eq(schema.loginCodes.used, false), gt(schema.loginCodes.expiresAt, new Date())))
    .orderBy(desc(schema.loginCodes.createdAt)).limit(1);
  if (!row || row.attempts >= MAX_ATTEMPTS) return null;
  if (row.codeHash !== (await hashSecret(`${email}:${code}`))) {
    await db.update(schema.loginCodes).set({ attempts: row.attempts + 1 }).where(eq(schema.loginCodes.id, row.id));
    return null;
  }
  await db.update(schema.loginCodes).set({ used: true }).where(eq(schema.loginCodes.id, row.id));
  const customer = await customerByEmail(email);
  return customer?.id ?? null;
}
