import { adminLogin } from "../actions";
import { Logo } from "@/components/Logo";

export const metadata = { title: "Back office", robots: { index: false } };

export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <div className="admin flex items-center justify-center px-6">
      <form action={adminLogin} className="card p-8 w-full max-w-sm flex flex-col gap-5">
        <Logo width={120} light="#141416" accent="#E8400C" />
        <h1 className="text-2xl font-semibold">Back office</h1>
        <label className="field">Password<input className="input" type="password" name="password" required autoFocus autoComplete="current-password" /></label>
        {error && <p className="text-sm text-[#C2370A]">Wrong password.</p>}
        <button className="btn btn-primary">Sign in</button>
      </form>
    </div>
  );
}
