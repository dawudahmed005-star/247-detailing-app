import "server-only";
import nodemailer from "nodemailer";
import { getDb, schema } from "./db";
import { site } from "./site";

export type Attachment = { filename: string; content: string; contentType: string };

/** True when emails can actually go out: your Google Workspace mailbox (SMTP) or Resend. */
export const emailConfigured = () => !!((process.env.SMTP_USER && process.env.SMTP_PASS) || (process.env.RESEND_API_KEY && process.env.EMAIL_FROM));

let transport: ReturnType<typeof nodemailer.createTransport> | null = null;
function smtp() {
  if (!transport) transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com", port: Number(process.env.SMTP_PORT || 465), secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: { user: process.env.SMTP_USER!, pass: process.env.SMTP_PASS! },
  });
  return transport;
}

/** Sends one email. Google Workspace (SMTP_USER and SMTP_PASS, an app password) first, Resend as a backup. */
export async function sendEmail(to: string, subject: string, text: string, opts: { replyTo?: string; attachments?: Attachment[] } = {}) {
  const from = process.env.EMAIL_FROM || (process.env.SMTP_USER ? `247 Detailing <${process.env.SMTP_USER}>` : "");
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      await smtp().sendMail({ from, to, subject, text, replyTo: opts.replyTo, attachments: opts.attachments?.map((a) => ({ filename: a.filename, content: a.content, contentType: a.contentType })) });
      return true;
    } catch (e) { console.error("SMTP send failed", e); }
  }
  if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
    try {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, text, reply_to: opts.replyTo,
          attachments: opts.attachments?.map((a) => ({ filename: a.filename, content: Buffer.from(a.content).toString("base64"), content_type: a.contentType })) }),
      });
      return r.ok;
    } catch { /* logged below as not sent */ }
  }
  return false;
}

/** Emails the business inbox (info@247detailing.co.uk) and logs it in the back office. */
export async function notifyOwner(opts: { bookingId?: number | null; subject: string; body: string; replyTo?: string; attachments?: Attachment[] }) {
  const to = process.env.OWNER_EMAIL || site.email;
  if (!to) return;
  const sent = await sendEmail(to, opts.subject, opts.body, { replyTo: opts.replyTo, attachments: opts.attachments });
  const db = await getDb();
  await db.insert(schema.messages).values({ bookingId: opts.bookingId ?? null, channel: "email", recipient: to, body: `${opts.subject}\n\n${opts.body}`, sent });
}

/** Sends an email and/or SMS (Twilio) to a customer when configured; always logs to the back office. */
export async function notify(opts: { bookingId?: number | null; email?: string | null; phone?: string | null; subject: string; body: string; logBody?: string }) {
  const db = await getDb();

  if (opts.email) {
    const sent = await sendEmail(opts.email, opts.subject, opts.body, { replyTo: site.email || undefined });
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
