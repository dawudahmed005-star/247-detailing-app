import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, CUSTOMER_COOKIE, DETAILER_COOKIE, verify } from "./auth";

export async function requireAdmin() {
  const v = await verify((await cookies()).get(ADMIN_COOKIE)?.value);
  if (v !== "admin") redirect("/admin/login");
}

export async function currentDetailerId(): Promise<number | null> {
  const v = await verify((await cookies()).get(DETAILER_COOKIE)?.value);
  return v && v.startsWith("d:") ? Number(v.slice(2)) : null;
}

export async function currentCustomerId(): Promise<number | null> {
  const v = await verify((await cookies()).get(CUSTOMER_COOKIE)?.value);
  return v && v.startsWith("c:") ? Number(v.slice(2)) : null;
}

export async function requireCustomer(): Promise<number> {
  const id = await currentCustomerId();
  if (!id) redirect("/account/login");
  return id;
}
