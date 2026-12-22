import { NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// A quick cookie check so guests never see a private page flash. The real session and role checks
// run in the server layouts and on the Express API.
export function proxy(request) {
  if (getSessionCookie(request)) return NextResponse.next();
  const { pathname, search } = request.nextUrl;
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("redirect", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/dashboard/:path*", "/checkout/:path*", "/cart/:path*", "/profile/:path*", "/payment/:path*"],
};
