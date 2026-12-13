import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  const cookieSecret = process.env.NEON_AUTH_COOKIE_SECRET;

  if (!baseUrl || !cookieSecret) {
    const setupUrl = request.nextUrl.clone();
    setupUrl.pathname = "/login";
    setupUrl.searchParams.set("setup", "required");
    return NextResponse.redirect(setupUrl);
  }

  try {
    const { createNeonAuth } = await import("@neon/auth/next/server");
    const auth = createNeonAuth({ baseUrl, cookies: { secret: cookieSecret } });
    return auth.middleware({ loginUrl: "/login" })(request);
  } catch {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("error", "session");
    return NextResponse.redirect(loginUrl);
  }
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
