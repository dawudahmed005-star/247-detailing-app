import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, CUSTOMER_COOKIE, DETAILER_COOKIE } from "@/lib/cookieNames";

// Sends signed-out visitors to the right sign-in page. The real check happens on the server for every page and action
// (requireAdmin, currentDetailerId, requireCustomer), which can read the signing key from the database.
export function middleware(req: NextRequest) {
  const p = req.nextUrl.pathname;
  const to = (path: string) => NextResponse.redirect(new URL(path, req.url));
  if (p.startsWith("/admin") && p !== "/admin/login" && !req.cookies.get(ADMIN_COOKIE)) return to("/admin/login");
  if (p.startsWith("/detailer") && p !== "/detailer/login" && !req.cookies.get(DETAILER_COOKIE)) return to("/detailer/login");
  if (p.startsWith("/account") && p !== "/account/login" && !req.cookies.get(CUSTOMER_COOKIE)) return to("/account/login");
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*", "/detailer/:path*", "/account/:path*"] };
