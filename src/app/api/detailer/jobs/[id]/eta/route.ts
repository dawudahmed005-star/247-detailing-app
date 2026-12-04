import { NextResponse } from "next/server";
import { detailerJob } from "@/lib/detailerApi";
import { sendEta } from "@/lib/jobs";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const b = await detailerJob(Number((await params).id));
  if (!b) return NextResponse.json({ error: "Not your job" }, { status: 403 });
  const { minutes } = await req.json().catch(() => ({}));
  const m = Math.round(Number(minutes));
  if (!(m >= 1 && m <= 240)) return NextResponse.json({ error: "Enter minutes between 1 and 240" }, { status: 400 });
  if (!["confirmed", "on_the_way"].includes(b.status)) return NextResponse.json({ error: "This job isn’t waiting for you" }, { status: 400 });
  await sendEta(b.id, m);
  return NextResponse.json({ ok: true });
}
