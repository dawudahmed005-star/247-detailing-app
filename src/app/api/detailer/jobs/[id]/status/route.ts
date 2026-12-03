import { NextResponse } from "next/server";
import { detailerJob } from "@/lib/detailerApi";
import { setJobStatus } from "@/lib/jobs";

const ALLOWED = ["confirmed", "on_the_way", "arrived", "in_progress", "completed", "no_show"];

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const b = await detailerJob(Number((await params).id));
  if (!b) return NextResponse.json({ error: "Not your job" }, { status: 403 });
  const { status, completionNotes, balancePaid } = await req.json();
  if (!ALLOWED.includes(status)) return NextResponse.json({ error: "Bad status" }, { status: 400 });
  await setJobStatus(b.id, status, { completionNotes, balancePaid });
  return NextResponse.json({ ok: true });
}
