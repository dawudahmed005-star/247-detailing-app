import { adminLogin, adminSetup } from "../actions";
import { adminPasswordIsSet } from "@/lib/adminPassword";
import { Logo } from "@/components/Logo";

export const metadata = { title: "Back office", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ error?: string; setup?: string }> }) {
  const { error, setup } = await searchParams;
  const isSet = await adminPasswordIsSet();
  if (!isSet) return (
    <div className="admin flex items-center justify-center px-6">
      <form action={adminSetup} className="card p-8 w-full max-w-md flex flex-col gap-5">
        <Logo width={120} light="#141416" accent="#A8862A" />
        <h1 className="text-2xl font-semibold">Welcome. Choose your back-office password.</h1>
        <p className="text-[15px] text-[#55575d]">This is the only time you’ll see this screen. Use at least 10 characters, and keep it somewhere safe.</p>
        <label className="field">New password<input className="input" type="password" name="password" required minLength={10} autoFocus autoComplete="new-password" /></label>
        <label className="field">Type it again<input className="input" type="password" name="confirm" required minLength={10} autoComplete="new-password" /></label>
        {setup === "short" && <p className="text-sm text-[#C2370A]">Use at least 10 characters.</p>}
        {setup === "match" && <p className="text-sm text-[#C2370A]">The two passwords don’t match.</p>}
        <button className="btn btn-primary">Save and open the back office</button>
      </form>
    </div>
  );
  return (
    <div className="admin flex items-center justify-center px-6">
      <form action={adminLogin} className="card p-8 w-full max-w-sm flex flex-col gap-5">
        <Logo width={120} light="#141416" accent="#A8862A" />
        <h1 className="text-2xl font-semibold">Back office</h1>
        <label className="field">Password<input className="input" type="password" name="password" required autoFocus autoComplete="current-password" /></label>
        {error && <p className="text-sm text-[#C2370A]">Wrong password.</p>}
        <button className="btn btn-primary">Sign in</button>
      </form>
    </div>
  );
}
