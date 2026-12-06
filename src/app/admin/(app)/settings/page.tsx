import { PageHead } from "@/components/admin/ui";
import { adminChangePassword, adminTestEmail } from "../../actions";
import { calendarToken } from "@/lib/calendar";
import { emailConfigured } from "@/lib/notify";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function Settings({ searchParams }: { searchParams: Promise<{ pw?: string; mail?: string }> }) {
  const { pw, mail } = await searchParams;
  const feed = `${site.url}/calendar/${await calendarToken()}.ics`;
  const owner = process.env.OWNER_EMAIL || site.email;
  return (
    <div className="flex flex-col gap-6">
      <PageHead title="Settings" />
      <section className="card p-6 flex flex-col gap-3 max-w-2xl">
        <h2 className="text-lg font-semibold">Emails to {owner}</h2>
        {emailConfigured()
          ? <p className="text-sm">Switched on. New bookings, moves, cancellations, messages and membership sign-ups are emailed to {owner}, with a calendar invite for each booking.</p>
          : <p className="text-sm text-[#C2370A]">Not switched on yet. Add SMTP_USER ({owner}) and SMTP_PASS (a Google app password) in your hosting settings. Until then, everything still appears under Messages here.</p>}
        <form action={adminTestEmail}><button className="btn btn-outline self-start">Send a test email</button></form>
        {mail === "ok" && <p className="text-sm text-[#16733f]">Test email sent. Check {owner}.</p>}
        {mail === "fail" && <p className="text-sm text-[#C2370A]">The test email didn’t send. Check SMTP_USER and SMTP_PASS.</p>}
      </section>
      <section className="card p-6 flex flex-col gap-3 max-w-2xl">
        <h2 className="text-lg font-semibold">Bookings in your Google Calendar</h2>
        <p className="text-sm">Add this private link once and every booking shows up in your calendar automatically. Keep it to yourself: it shows customer details.</p>
        <input className="input font-mono text-xs" readOnly value={feed} aria-label="Private calendar link" />
        <ol className="text-sm list-decimal pl-5 flex flex-col gap-1">
          <li>On a computer, open Google Calendar signed in as {owner}.</li>
          <li>Next to “Other calendars”, click <b>+</b>, then <b>From URL</b>.</li>
          <li>Paste the link above and click <b>Add calendar</b>.</li>
        </ol>
        <p className="text-sm text-[#6b6e74]">Google checks the link every few hours. For instant updates, open the calendar invite attached to each booking email.</p>
      </section>
      <form action={adminChangePassword} className="card p-6 flex flex-col gap-4 max-w-md">
        <h2 className="text-lg font-semibold">Change back-office password</h2>
        <label className="field">New password<input className="input" type="password" name="password" required minLength={10} autoComplete="new-password" /></label>
        <label className="field">Type it again<input className="input" type="password" name="confirm" required minLength={10} autoComplete="new-password" /></label>
        {pw === "ok" && <p className="text-sm text-[#16733f]">Password changed.</p>}
        {pw === "bad" && <p className="text-sm text-[#C2370A]">Use at least 10 characters, the same both times.</p>}
        {pw === "env" && <p className="text-sm text-[#C2370A]">Your password is set by ADMIN_PASSWORD in your hosting settings, so change it there.</p>}
        <button className="btn btn-primary self-start">Save new password</button>
      </form>
      <p className="text-sm text-[#6b6e74] max-w-xl">Detailer PINs are under Detailers. On the live site each detailer starts with a random PIN: check them there and share each one with its detailer.</p>
    </div>
  );
}
