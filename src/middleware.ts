import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, CUSTOMER_COOKIE, DETAILER_COOKIE, verify } from "@/lib/auth";

export async function middleware(req: NextRequest) {
  const p = req.nextUrl.pathname;
  if (p.startsWith("/admin") && p !== "/admin/login") {
    if ((await verify(req.cookies.get(ADMIN_COOKIE)?.value)) !== "admin") return NextResponse.redirect(new URL("/admin/login", req.url));
  }
  if (p.startsWith("/detailer") && p !== "/detailer/login") {
    const v = await verify(req.cookies.get(DETAILER_COOKIE)?.value);
    if (!v?.startsWith("d:")) return NextResponse.redirect(new URL("/detailer/login", req.url));
  }
  if (p.startsWith("/account") && p !== "/account/login") {
    const v = await verify(req.cookies.get(CUSTOMER_COOKIE)?.value);
    if (!v?.startsWith("c:")) return NextResponse.redirect(new URL("/account/login", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*", "/detailer/:path*", "/account/:path*"] };
