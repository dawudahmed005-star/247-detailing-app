import { NextResponse } from "next/server";
import { coverage, normalisePostcode } from "@/lib/geo";

export async function POST(req: Request) {
  const { postcode } = await req.json().catch(() => ({}));
  const pc = normalisePostcode(String(postcode || ""));
  if (!pc) return NextResponse.json({ ok: false, error: "That doesn’t look like a UK postcode." }, { status: 400 });
  const c = await coverage(pc);
  return NextResponse.json({ ok: true, ...c, covered: c.zone !== "quote" });
}
