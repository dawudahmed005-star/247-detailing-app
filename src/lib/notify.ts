import "server-only";
import nodemailer from "nodemailer";
import { getDb, schema } from "./db";
import { site } from "./site";

export type Attachment = { filename: string; content: string; contentType: string };

/** True when emails can actually go out: your Google Workspace mailbox (SMTP) or Resend. */
export const emailConfigured = () => !!((process.env.SMTP_USER && process.env.SMTP_PASS) || (process.env.RESEND_API_KEY && process.env.EMAIL_FROM));


const escapeHtml = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const linkify = (t: string) => t.replace(/https?:\/\/[^\s<]+[^\s<.,:;)]/g, (u) => `<a href="${u}" style="color:#a8862a;font-weight:600;overflow-wrap:anywhere">${u.replace(/^https?:\/\//, "")}</a>`);

/** The same message as a branded HTML email: logo header, the text as paragraphs, and a footer with WhatsApp and the website. */
export function brandedHtml(subject: string, text: string) {
  const wa = site.whatsapp ? `https://wa.me/${site.whatsapp.replace(/\D/g, "").replace(/^0/, "44")}` : "";
  const blocks = text.trim().split(/\n{2,}/).map((block) => {
    const lines = block.split("\n");
    if (lines.every((l) => /^\s{2,}\S/.test(l) && l.includes(":"))) {
      const rows = lines.map((l) => { const i = l.lastIndexOf(":"); return `<tr><td style="padding:6px 0;color:#3a3b40">${escapeHtml(l.slice(0, i).trim())}</td><td style="padding:6px 0;text-align:right;font-weight:600;color:#070707;white-space:nowrap">${escapeHtml(l.slice(i + 1).trim())}</td></tr>`; }).join("");
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e6e2d8;border-bottom:1px solid #e6e2d8;margin:4px 0 18px;font-size:15px">${rows}</table>`;
    }
    return `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#1d1d1f">${lines.map((l) => linkify(escapeHtml(l))).join("<br>")}</p>`;
  }).join("");
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:#f4f2ee;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f2ee"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden">
<tr><td align="center" style="background:#070707;padding:22px"><a href="${site.url}"><img src="${site.url}/email/logo-gold.png" width="180" height="90" alt="247 Detailing" style="display:block;border:0"></a></td></tr>
<tr><td style="height:4px;background:#c9a24a;font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td style="padding:28px 28px 12px">${blocks}</td></tr>
<tr><td style="padding:18px 28px 26px;border-top:1px solid #eeeae2;font-size:13px;line-height:1.6;color:#6b6b70">
<b style="color:#070707">247 Detailing</b> · Mobile valeting and detailing from Colindale, NW9<br>
${wa ? `<a href="${wa}" style="color:#a8862a;font-weight:600">WhatsApp us</a> · ` : ""}<a href="${site.url}" style="color:#a8862a;font-weight:600">247detailing.co.uk</a>${site.email ? ` · <a href="mailto:${site.email}" style="color:#a8862a">${site.email}</a>` : ""}
</td></tr></table></td></tr></table></body></html>`;
}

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
  const html = brandedHtml(subject, text);
  const from = process.env.EMAIL_FROM || (process.env.SMTP_USER ? `247 Detailing <${process.env.SMTP_USER}>` : "");
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      await smtp().sendMail({ from, to, subject, text, html, replyTo: opts.replyTo, attachments: opts.attachments?.map((a) => ({ filename: a.filename, content: a.content, contentType: a.contentType })) });
      return true;
    } catch (e) { console.error("SMTP send failed", e); }
  }
  if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
    try {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, text, html, reply_to: opts.replyTo,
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
