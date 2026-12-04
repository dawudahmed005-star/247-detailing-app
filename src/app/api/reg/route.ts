import { NextRequest, NextResponse } from "next/server";
import { lookupReg } from "@/lib/regLookup";

// Simple per-visitor limit so the free API quota isn't burned: 15 lookups an hour.
const hits = new Map<string, number[]>();
function allowed(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 3600_000);
  if (list.length >= 15) return false;
  list.push(now); hits.set(ip, list);
  return true;
}

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-nf-client-connection-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0] ?? "anon";
  if (!allowed(ip)) return NextResponse.json({ ok: false, reason: "busy" }, { status: 429 });
  const r = await lookupReg(req.nextUrl.searchParams.get("reg") ?? "");
  return NextResponse.json(r, { headers: { "Cache-Control": "no-store" } });
}
