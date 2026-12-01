import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";

const hasNeonAuthEnv = Boolean(
  process.env.NEON_AUTH_BASE_URL && process.env.NEON_AUTH_COOKIE_SECRET
);

const neonAuthMiddleware = hasNeonAuthEnv
  ? auth.middleware({ loginUrl: "/auth" })
  : null;

export default async function middleware(request, event) {
  const { pathname, searchParams } = request.nextUrl;

  if (
    pathname.startsWith("/dashboard") ||
    searchParams.has("neon_auth_session_verifier")
  ) {
    if (!neonAuthMiddleware) {
      if (pathname.startsWith("/dashboard")) {
        return NextResponse.redirect(new URL("/auth", request.url));
      }
      return NextResponse.next();
    }
    try {
      return await neonAuthMiddleware(request, event);
    } catch {
      if (pathname.startsWith("/dashboard")) {
        return NextResponse.redirect(new URL("/auth", request.url));
      }
      return NextResponse.next();
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard/:path*"],
};
