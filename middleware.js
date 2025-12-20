import { NextResponse } from "next/server";

export function middleware(req) {
  const session = req.cookies.get("session"); // 👈 YOUR cookie
  const { pathname } = req.nextUrl;

  // Allow login page & APIs
  if (pathname === "/login" || pathname.startsWith("/api")) {
    return NextResponse.next();
  }

  // If not logged in, redirect to login
  if (!session) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/"], // protect home page
};
