import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ADMIN_SESSION_COOKIE = "rd_admin_session";

export function proxy(request: NextRequest) {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;

  if (!token || token.length < 32) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/dashboard/:path*",
    "/admin/registrations/:path*",
    "/admin/teams/:path*",
    "/admin/team/:path*",
    "/admin/contacts/:path*",
    "/admin/certificates/:path*",
  ],
};
