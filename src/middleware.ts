import { NextResponse, type NextRequest } from "next/server";

/**
 * Serves src/app/admin at the root of admin.shortestpath.org (admin.localhost
 * in development) and hides it on every other host. This only routes requests.
 * Access is checked by requireAdmin() in each admin page and action.
 */
export function middleware(request: NextRequest) {
  // After a form redirect, Next.js loads the next page through its own internal
  // host and passes the original one in x-forwarded-host.
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  const url = request.nextUrl.clone();
  const isAuthRoute = url.pathname.startsWith("/api/auth/");

  if (host.startsWith("admin.")) {
    if (!isAuthRoute) url.pathname = `/admin${url.pathname === "/" ? "" : url.pathname}`;
    const response = isAuthRoute ? NextResponse.next() : NextResponse.rewrite(url);
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("X-Frame-Options", "DENY");
    return response;
  }

  if (isAuthRoute || url.pathname === "/admin" || url.pathname.startsWith("/admin/")) {
    return new NextResponse("Not found", { status: 404 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/|favicon.ico$).*)"],
};
