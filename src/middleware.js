import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";

const neonAuthMiddleware = auth.middleware({
  loginUrl: "/auth",
});

export default function middleware(request, event) {
  const { pathname, searchParams } = request.nextUrl;

  if (
    pathname.startsWith("/dashboard") ||
    searchParams.has("neon_auth_session_verifier")
  ) {
    return neonAuthMiddleware(request, event);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard/:path*"],
};
