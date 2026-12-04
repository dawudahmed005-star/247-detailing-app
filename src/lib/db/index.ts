import "server-only";
import { drizzle as drizzlePg } from "drizzle-orm/postgres-js";
import { drizzle as drizzleLite } from "drizzle-orm/pglite";
import postgres from "postgres";
import { sql } from "drizzle-orm";
import * as schema from "./schema";
import { DDL } from "./ddl";
import { SEED_ADDONS, SEED_DETAILERS, SEED_SERVICES } from "./seed";

type DB = ReturnType<typeof drizzleLite<typeof schema>>;

const g = globalThis as unknown as { __db?: DB; __dbReady?: Promise<void> };

/**
 * Which database to use:
 * - On Netlify, Netlify Database sets NETLIFY_DB_URL and creates the tables from netlify/database/migrations on each deploy.
 * - Any other Postgres (Neon, Supabase…) via DATABASE_URL: tables are created here on first use.
 * - Neither: a built-in Postgres stored in ./.data, for running on your own computer.
 */
async function create(): Promise<{ db: DB; exec: ((sql: string) => Promise<unknown>) | null }> {
  const netlify = process.env.NETLIFY_DB_URL;
  const url = netlify || process.env.DATABASE_URL;
  if (url) {
    const client = postgres(url, { prepare: false, max: 5 });
    return { db: drizzlePg(client, { schema }) as unknown as DB, exec: netlify ? null : (s) => client.unsafe(s) };
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { mkdirSync } = await import("node:fs");
  const dir = process.cwd() + "/.data/pglite";
  mkdirSync(dir, { recursive: true });
  const lite = new PGlite(dir);
  return { db: drizzleLite(lite, { schema }), exec: (s) => lite.exec(s) };
}

async function prepare(db: DB, exec: ((s: string) => Promise<unknown>) | null) {
  if (exec) {
    await exec(DDL);
    // Outside Netlify, apply later migrations once (Netlify applies them itself on deploy).
    const { readFileSync, readdirSync } = await import("node:fs");
    const dir = process.cwd() + "/netlify/database/migrations";
    const rowsOf = (r: unknown) => ((r as { rows?: unknown[] }).rows ?? (r as unknown[])) as { key: string }[];
    const done = new Set(rowsOf(await db.execute(sql`select key from settings where key like 'migration:%'`)).map((r) => r.key.slice(10)));
    for (const f of readdirSync(dir).filter((f) => f.endsWith(".sql") && f >= "0003").sort()) {
      if (done.has(f)) continue;
      await exec(readFileSync(`${dir}/${f}`, "utf8"));
      await db.execute(sql`insert into settings (key, value) values (${"migration:" + f}, ${new Date().toISOString()}) on conflict (key) do nothing`);
    }
  }
  const existing = await db.select({ id: schema.services.id }).from(schema.services).limit(1);
  if (existing.length === 0) {
    await db.insert(schema.services).values(SEED_SERVICES);
    await db.insert(schema.addons).values(SEED_ADDONS);
  }
  const ds = await db.select({ id: schema.detailers.id }).from(schema.detailers).limit(1);
  if (ds.length === 0) await db.insert(schema.detailers).values(SEED_DETAILERS);
}

export async function getDb(): Promise<DB> {
  if (!g.__dbReady) {
    g.__dbReady = create().then(({ db, exec }) => { g.__db = db; return prepare(db, exec); });
  }
  await g.__dbReady;
  return g.__db!;
}

export { schema };
