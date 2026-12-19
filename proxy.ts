


import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";

const AUTH_ROUTES = ["/login", "/signup"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  const isAuthRoute = AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
  const isOnboardingRoute = pathname === "/onboarding" || pathname.startsWith("/onboarding/");
  
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  // 1. Unauthenticated users can only visit /login and /signup
  if (!session) {
    if (isAuthRoute) return NextResponse.next();
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // 2. Authenticated users who haven't finished onboarding must stay on /onboarding
  if (!session.onboardingCompleted) {
    if (isOnboardingRoute) return NextResponse.next();
    return NextResponse.redirect(new URL("/onboarding", request.url));
  }

  // 3. Onboarded users shouldn't land back on /, /login, /signup, or /onboarding
  if (pathname === "/" || isAuthRoute || isOnboardingRoute) {
    return NextResponse.redirect(new URL("/people", request.url));
  }

  // 4. Optimistic admin gate (still verified against DB inside /admin pages & actions)
  if (isAdminRoute && session.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/people", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Skip API routes (they check auth themselves) and static assets
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

