import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSchema, logActivity, createNotification } from "@/lib/schema";
import { getServerSession } from "@/lib/auth/session";
import {
  verifyOAuthState,
  exchangeCodeForTokens,
  getGoogleRedirectUri,
  fetchDriveAbout,
  createDriveFolder,
} from "@/lib/googleDrive";
import { encryptToken } from "@/lib/security";

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const errorParam = searchParams.get("error");

  if (errorParam) {
    return NextResponse.redirect(
      `${origin}/dashboard/integrations/google?error=${encodeURIComponent(errorParam)}`
    );
  }

  const authData = await getServerSession();
  if (!authData || !code || !state || !verifyOAuthState(state, authData.user.id)) {
    return NextResponse.redirect(
      `${origin}/dashboard/integrations/google?error=invalid_oauth_state`
    );
  }

  try {
    await ensureSchema();
    const tokens = await exchangeCodeForTokens(code, getGoogleRedirectUri(origin));
    const about = await fetchDriveAbout(tokens.access_token);
    const googleEmail = about.user?.emailAddress;
    const googleName = about.user?.displayName || "";
    const storageLimit = Number(about.storageQuota?.limit || 0);
    const storageUsed = Number(about.storageQuota?.usage || 0);

    if (!googleEmail) {
      throw new Error("Could not retrieve Google account email");
    }

    const rootFolder = await createDriveFolder(tokens.access_token, "TeleCloud");
    const encryptedRefresh = encryptToken(tokens.refresh_token || "");
    const expiresAt = new Date(Date.now() + (tokens.expires_in || 3600) * 1000);

    const sql = getDb();
    const existingCount = await sql`
      SELECT COUNT(*)::int AS cnt FROM google_drive_connections WHERE user_id = ${authData.user.id}
    `;
    const isDefault = (existingCount[0]?.cnt || 0) === 0;

    await sql`
      INSERT INTO google_drive_connections (
        user_id, google_email, google_name, encrypted_refresh_token,
        access_token, token_expires_at, root_folder_id,
        storage_limit, storage_used, is_default, status
      )
      VALUES (
        ${authData.user.id}, ${googleEmail}, ${googleName}, ${encryptedRefresh},
        ${tokens.access_token}, ${expiresAt}, ${rootFolder.id},
        ${storageLimit}, ${storageUsed}, ${isDefault}, 'connected'
      )
      ON CONFLICT (user_id, google_email) DO UPDATE SET
        google_name = EXCLUDED.google_name,
        encrypted_refresh_token = CASE
          WHEN EXCLUDED.encrypted_refresh_token IS NOT NULL AND EXCLUDED.encrypted_refresh_token != ''
          THEN EXCLUDED.encrypted_refresh_token
          ELSE google_drive_connections.encrypted_refresh_token
        END,
        access_token = EXCLUDED.access_token,
        token_expires_at = EXCLUDED.token_expires_at,
        storage_limit = EXCLUDED.storage_limit,
        storage_used = EXCLUDED.storage_used,
        status = 'connected',
        updated_at = NOW()
    `;

    await logActivity({
      userId: authData.user.id,
      action: "drive.connected",
      resourceType: "google_drive",
      details: `Connected Google Drive (${googleEmail})`,
    });

    await createNotification({
      userId: authData.user.id,
      title: "Google Drive Connected",
      message: `${googleEmail} is now connected to TeleCloud.`,
      type: "success",
    });

    return NextResponse.redirect(`${origin}/dashboard/integrations/google?connected=1`);
  } catch (err) {
    console.error("Google OAuth callback error:", err?.message);
    return NextResponse.redirect(
      `${origin}/dashboard/integrations/google?error=oauth_failed`
    );
  }
}
