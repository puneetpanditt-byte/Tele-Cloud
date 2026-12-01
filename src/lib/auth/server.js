import { createNeonAuth } from "@neon/auth/next/server";

export const auth = createNeonAuth({
  baseUrl:
    process.env.NEON_AUTH_BASE_URL ||
    "https://ep-dry-shape-bi3jt5fp.neonauth.c-5.ap-southeast-1.aws.neon.tech/neondb/auth",

  cookies: {
    secret:
      process.env.NEON_AUTH_COOKIE_SECRET ||
      "telecloud-fallback-32-char-secret-key!",
  },
});
