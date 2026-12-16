import { NextResponse, type NextRequest } from "next/server";
import { getAuth } from "@/lib/auth/server";

export async function proxy(request: NextRequest) {
  if (!process.env.NEON_AUTH_BASE_URL || !process.env.NEON_AUTH_COOKIE_SECRET) {
    const setupUrl = request.nextUrl.clone();
    setupUrl.pathname = "/login";
    setupUrl.searchParams.set("setup", "required");
    return NextResponse.redirect(setupUrl);
  }

  try {
    return await getAuth().middleware({ loginUrl: "/login" })(request);
  } catch (error) {
    console.error("ASPIRE route authentication middleware failed.", error);
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("error", "session");
    return NextResponse.redirect(loginUrl);
  }
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
