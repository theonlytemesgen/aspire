import { getAuth } from "@/lib/auth/server";

export default getAuth().middleware({ loginUrl: "/login" });

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
