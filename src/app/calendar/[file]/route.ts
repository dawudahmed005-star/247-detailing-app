import { NextRequest } from "next/server";
import { bookingFeed, calendarToken } from "@/lib/calendar";
import { sameText } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Private calendar link (/calendar/<secret>.ics) that Google Calendar can subscribe to. */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const token = await calendarToken();
  if (!file.endsWith(".ics") || !sameText(file.slice(0, -4), token)) return new Response("Not found", { status: 404 });
  return new Response(await bookingFeed(), {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "private, max-age=300", "Content-Disposition": "inline; filename=247-detailing-bookings.ics" },
  });
}
