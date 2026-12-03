import { NextResponse } from "next/server";
import { isCovered, lookupPostcode, maybeInCongestionZone, normalisePostcode } from "@/lib/geo";

export async function POST(req: Request) {
  const { postcode } = await req.json().catch(() => ({}));
  const pc = normalisePostcode(String(postcode || ""));
  if (!pc) return NextResponse.json({ ok: false, error: "That doesn’t look like a UK postcode." }, { status: 400 });
  const geo = await lookupPostcode(pc);
  return NextResponse.json({ ok: true, postcode: pc, covered: isCovered(pc), congestion: maybeInCongestionZone(pc), lat: geo?.lat ?? null, lng: geo?.lng ?? null, district: geo?.district ?? null });
}
