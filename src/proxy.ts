import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;
  const isAdmin = req.auth?.user?.role === "ADMIN";

  const protectedStudentRoutes = ["/dashboard", "/interview", "/resume"];
  const protectedAdminRoutes = ["/admin"];

  if (protectedAdminRoutes.some((r) => pathname.startsWith(r))) {
    if (!isLoggedIn) return NextResponse.redirect(new URL("/login", req.url));
    if (!isAdmin) return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  if (protectedStudentRoutes.some((r) => pathname.startsWith(r))) {
    if (!isLoggedIn) return NextResponse.redirect(new URL("/login", req.url));
    if (isAdmin) return NextResponse.redirect(new URL("/admin", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/dashboard/:path*", "/interview/:path*", "/resume/:path*", "/admin/:path*"],
};
