import "server-only";
import { getDb, schema } from "./db";

/** Sends an email (Resend) and/or SMS (Twilio) when configured; always logs to the back office. */
export async function notify(opts: { bookingId?: number | null; email?: string | null; phone?: string | null; subject: string; body: string; logBody?: string }) {
  const db = await getDb();
  const jobs: Promise<unknown>[] = [];

  if (opts.email) {
    let sent = false;
    if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
      jobs.push(
        fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({ from: process.env.EMAIL_FROM, to: opts.email, subject: opts.subject, text: opts.body }),
        }).then((r) => { sent = r.ok; }).catch(() => {}),
      );
    }
    await Promise.all(jobs);
    await db.insert(schema.messages).values({ bookingId: opts.bookingId ?? null, channel: "email", recipient: opts.email, body: `${opts.subject}\n\n${opts.logBody ?? opts.body}`, sent });
  }

  if (opts.phone) {
    let sent = false;
    const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: tok, TWILIO_FROM: from } = process.env;
    if (sid && tok && from) {
      const to = opts.phone.replace(/\s/g, "").replace(/^0/, "+44");
      try {
        const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
          method: "POST",
          headers: { Authorization: "Basic " + Buffer.from(`${sid}:${tok}`).toString("base64"), "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ To: to, From: from, Body: opts.body }),
        });
        sent = r.ok;
      } catch {}
    }
    await db.insert(schema.messages).values({ bookingId: opts.bookingId ?? null, channel: "sms", recipient: opts.phone, body: opts.logBody ?? opts.body, sent });
  }
}
