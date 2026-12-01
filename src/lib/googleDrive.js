import crypto from "crypto";
import { decryptToken } from "@/lib/security";
import { getDb } from "@/lib/db";

const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_DRIVE_API = "https://www.googleapis.com/drive/v3";
const GOOGLE_UPLOAD_API = "https://www.googleapis.com/upload/drive/v3";

export function isGoogleOAuthConfigured() {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );
}

export function getGoogleRedirectUri(origin) {
  return (
    process.env.GOOGLE_REDIRECT_URI ||
    `${origin}/api/integrations/google/callback`
  );
}

export function signOAuthState(userId) {
  const secret =
    process.env.NEON_AUTH_COOKIE_SECRET || "telecloud-oauth-state-secret";
  const payload = `${userId}:${Date.now()}`;
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return Buffer.from(`${payload}:${sig}`).toString("base64url");
}

export function verifyOAuthState(stateParam, expectedUserId) {
  try {
    const decoded = Buffer.from(stateParam, "base64url").toString("utf8");
    const [userId, timestamp, sig] = decoded.split(":");
    if (!userId || !timestamp || !sig || userId !== expectedUserId) {
      return false;
    }
    if (Date.now() - Number(timestamp) > 15 * 60 * 1000) {
      return false;
    }
    const secret =
      process.env.NEON_AUTH_COOKIE_SECRET || "telecloud-oauth-state-secret";
    const expectedSig = crypto
      .createHmac("sha256", secret)
      .update(`${userId}:${timestamp}`)
      .digest("hex");
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig));
  } catch {
    return false;
  }
}

export function buildGoogleAuthUrl(state, redirectUri) {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID || "",
    redirect_uri: redirectUri || process.env.GOOGLE_REDIRECT_URI || "",
    response_type: "code",
    scope: [
      "https://www.googleapis.com/auth/drive.file",
      "https://www.googleapis.com/auth/userinfo.email",
      "https://www.googleapis.com/auth/userinfo.profile",
    ].join(" "),
    access_type: "offline",
    prompt: "consent",
    state,
  });
  return `${GOOGLE_AUTH_URL}?${params.toString()}`;
}

export async function exchangeCodeForTokens(code, redirectUri) {
  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID || "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
      redirect_uri: redirectUri || process.env.GOOGLE_REDIRECT_URI || "",
      grant_type: "authorization_code",
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google token exchange failed: ${errText}`);
  }
  return res.json();
}

export async function getValidAccessToken(connection) {
  const now = Date.now();
  if (
    connection.access_token &&
    connection.token_expires_at &&
    new Date(connection.token_expires_at).getTime() - 60_000 > now
  ) {
    return connection.access_token;
  }

  const refreshToken = decryptToken(connection.encrypted_refresh_token);
  if (!refreshToken) {
    throw new Error("Missing refresh token for Google Drive connection");
  }

  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID || "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });

  if (!res.ok) {
    const sql = getDb();
    await sql`
      UPDATE google_drive_connections
      SET status = 'revoked', updated_at = NOW()
      WHERE id = ${connection.id}
    `;
    throw new Error("Google Drive token expired or revoked");
  }

  const data = await res.json();
  const expiresAt = new Date(Date.now() + (data.expires_in || 3600) * 1000);
  const sql = getDb();
  await sql`
    UPDATE google_drive_connections
    SET access_token = ${data.access_token}, token_expires_at = ${expiresAt}, status = 'connected', updated_at = NOW()
    WHERE id = ${connection.id}
  `;

  return data.access_token;
}

export async function fetchDriveAbout(accessToken) {
  const res = await fetch(
    `${GOOGLE_DRIVE_API}/about?fields=user(emailAddress,displayName),storageQuota(limit,usage,usageInDrive)`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!res.ok) {
    throw new Error("Failed to fetch Google Drive quota");
  }
  return res.json();
}

export async function createDriveFolder(accessToken, name, parentId = null) {
  const metadata = {
    name,
    mimeType: "application/vnd.google-apps.folder",
    ...(parentId ? { parents: [parentId] } : {}),
  };
  const res = await fetch(`${GOOGLE_DRIVE_API}/files`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(metadata),
  });
  if (!res.ok) {
    throw new Error("Failed to create folder on Google Drive");
  }
  return res.json();
}

export async function findOrCreateDriveFolder(accessToken, name, parentId = null) {
  const escaped = name.replace(/'/g, "\\'");
  const q = [
    `name='${escaped}'`,
    `mimeType='application/vnd.google-apps.folder'`,
    `trashed=false`,
    parentId ? `'${parentId}' in parents` : null,
  ]
    .filter(Boolean)
    .join(" and ");

  const searchRes = await fetch(
    `${GOOGLE_DRIVE_API}/files?q=${encodeURIComponent(q)}&fields=files(id,name)&pageSize=1`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (searchRes.ok) {
    const data = await searchRes.json();
    if (data.files && data.files.length > 0) {
      return data.files[0];
    }
  }
  return createDriveFolder(accessToken, name, parentId);
}

export async function uploadFileToDrive(
  accessToken,
  { name, mimeType, buffer, parentFolderId }
) {
  const metadata = {
    name,
    ...(parentFolderId ? { parents: [parentFolderId] } : {}),
  };

  const boundary = "telecloud_boundary_" + Date.now();
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const metaPart =
    delimiter +
    "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
    JSON.stringify(metadata);

  const fileHeader =
    delimiter + `Content-Type: ${mimeType}\r\n\r\n`;

  const body = Buffer.concat([
    Buffer.from(metaPart, "utf8"),
    Buffer.from(fileHeader, "utf8"),
    buffer,
    Buffer.from(closeDelimiter, "utf8"),
  ]);

  const res = await fetch(
    `${GOOGLE_UPLOAD_API}/files?uploadType=multipart&fields=id,name,mimeType,size`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": `multipart/related; boundary=${boundary}`,
      },
      body,
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google Drive upload failed: ${errText}`);
  }
  return res.json();
}

export async function deleteDriveFile(accessToken, driveFileId) {
  if (!driveFileId) return;
  await fetch(`${GOOGLE_DRIVE_API}/files/${driveFileId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export async function renameDriveFile(accessToken, driveFileId, newName) {
  if (!driveFileId) return;
  await fetch(`${GOOGLE_DRIVE_API}/files/${driveFileId}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name: newName }),
  });
}

export async function downloadDriveFile(accessToken, driveFileId) {
  const res = await fetch(
    `${GOOGLE_DRIVE_API}/files/${driveFileId}?alt=media`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!res.ok) {
    throw new Error("Failed to download file from Google Drive");
  }
  return res;
}
