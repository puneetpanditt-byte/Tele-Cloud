import crypto from "crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSchema, logActivity } from "@/lib/schema";
import {
  getServerSession,
  unauthorizedResponse,
  notFoundResponse,
  serverErrorResponse,
} from "@/lib/auth/session";

export async function POST(request, context) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { fileId } = await context.params;
    const body = await request.json().catch(() => ({}));
    const expiresInDays = body.expiresInDays ? Number(body.expiresInDays) : null;
    const expiresAt = expiresInDays
      ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
      : null;

    const sql = getDb();

    const [file] = await sql`
      SELECT * FROM files WHERE id = ${fileId} AND user_id = ${authData.user.id}
    `;
    if (!file) return notFoundResponse("File not found");

    const token = file.share_token || crypto.randomBytes(16).toString("base64url");

    const [updated] = await sql`
      UPDATE files
      SET share_token = ${token}, is_public = TRUE, share_expires_at = ${expiresAt}, updated_at = NOW()
      WHERE id = ${fileId} AND user_id = ${authData.user.id}
      RETURNING id, name, share_token, is_public, share_expires_at
    `;

    await logActivity({
      userId: authData.user.id,
      projectId: file.project_id,
      action: "file.shared",
      resourceType: "file",
      resourceId: fileId,
      details: `Created share link for "${file.name}"`,
    });

    const { origin } = new URL(request.url);
    const extMatch = (file.name || "").match(/\.[a-z0-9]{1,10}$/i);
    const ext = extMatch ? extMatch[0].toLowerCase() : "";
    return NextResponse.json({
      file: updated,
      shareUrl: `${origin}/api/files/${fileId}/download?token=${token}${ext}`,
    });
  } catch (error) {
    return serverErrorResponse(error, "Failed to create share link");
  }
}
