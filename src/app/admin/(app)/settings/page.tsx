import { PageHead } from "@/components/admin/ui";
import { adminChangePassword } from "../../actions";

export const dynamic = "force-dynamic";

export default async function Settings({ searchParams }: { searchParams: Promise<{ pw?: string }> }) {
  const { pw } = await searchParams;
  return (
    <div className="flex flex-col gap-6">
      <PageHead title="Settings" />
      <form action={adminChangePassword} className="card p-6 flex flex-col gap-4 max-w-md">
        <h2 className="text-lg font-semibold">Change back-office password</h2>
        <label className="field">New password<input className="input" type="password" name="password" required minLength={10} autoComplete="new-password" /></label>
        <label className="field">Type it again<input className="input" type="password" name="confirm" required minLength={10} autoComplete="new-password" /></label>
        {pw === "ok" && <p className="text-sm text-[#16733f]">Password changed.</p>}
        {pw === "bad" && <p className="text-sm text-[#C2370A]">Use at least 10 characters, the same both times.</p>}
        {pw === "env" && <p className="text-sm text-[#C2370A]">Your password is set by ADMIN_PASSWORD in Netlify, so change it there.</p>}
        <button className="btn btn-primary self-start">Save new password</button>
      </form>
      <p className="text-sm text-[#6b6e74] max-w-xl">Detailer PINs are under Detailers. On the live site each detailer starts with a random PIN: check them there and share each one with its detailer.</p>
    </div>
  );
}
