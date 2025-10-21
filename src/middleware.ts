import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const publicRoutes = ["/login", "/signup"];
const landingPages = ["/"];

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Allow public routes
  if (publicRoutes.includes(pathname)) {
    return NextResponse.next();
  }

  // Landing page is public - let client-side redirect handle auth
  if (landingPages.includes(pathname)) {
    return NextResponse.next();
  }

  // For protected routes in /app, client-side will handle auth via useSession
  // This middleware mainly just allows requests to pass through
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
