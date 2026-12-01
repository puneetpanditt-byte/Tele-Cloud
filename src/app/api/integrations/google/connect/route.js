import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import {
  isGoogleOAuthConfigured,
  getGoogleRedirectUri,
  signOAuthState,
  buildGoogleAuthUrl,
} from "@/lib/googleDrive";

export async function GET(request) {
  const { origin } = new URL(request.url);
  const authData = await getServerSession();
  if (!authData) {
    return NextResponse.redirect(`${origin}/auth`);
  }

  if (!isGoogleOAuthConfigured()) {
    return NextResponse.redirect(
      `${origin}/dashboard/integrations/google?error=missing_google_oauth`
    );
  }

  const state = signOAuthState(authData.user.id);
  const redirectUri = getGoogleRedirectUri(origin);
  const url = buildGoogleAuthUrl(state, redirectUri);
  return NextResponse.redirect(url);
}
