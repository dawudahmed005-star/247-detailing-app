import Link from "next/link";
import { desc } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { fmt } from "@/lib/time";
import { PageHead } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function Messages() {
  const db = await getDb();
  const rows = await db.select().from(schema.messages).orderBy(desc(schema.messages.createdAt)).limit(200);
  const live = !!process.env.RESEND_API_KEY || !!process.env.TWILIO_ACCOUNT_SID;
  return (
    <div className="max-w-4xl">
      <PageHead title="Messages" sub={live ? "Emails and texts sent to customers." : "Email and SMS aren’t connected yet, so messages are logged here instead of sent. See the README to connect them."} />
      <div className="card divide-y divide-[#efefea]">
        {rows.length === 0 && <div className="p-6 text-[#6B6D72]">Nothing yet.</div>}
        {rows.map((m) => (
          <div key={m.id} className="p-4 text-sm">
            <div className="text-xs text-[#6B6D72]">{m.channel.toUpperCase()} to {m.recipient} · {fmt.day(m.createdAt)} {fmt.time(m.createdAt)} · {m.sent ? "sent" : "logged only"}{m.bookingId && <> · <Link className="underline" href={`/admin/jobs/${m.bookingId}`}>job</Link></>}</div>
            <div className="whitespace-pre-wrap mt-1">{m.body}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
