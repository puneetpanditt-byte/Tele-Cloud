import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSchema, logActivity } from "@/lib/schema";
import {
  getServerSession,
  unauthorizedResponse,
  notFoundResponse,
  serverErrorResponse,
} from "@/lib/auth/session";

export async function PATCH(request, context) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { accountId } = await context.params;
    const body = await request.json();
    const sql = getDb();

    const [existing] = await sql`
      SELECT id FROM google_drive_connections
      WHERE id = ${accountId} AND user_id = ${authData.user.id}
    `;
    if (!existing) return notFoundResponse("Drive account not found");

    if (body.isDefault) {
      await sql`
        UPDATE google_drive_connections SET is_default = FALSE WHERE user_id = ${authData.user.id}
      `;
      await sql`
        UPDATE google_drive_connections SET is_default = TRUE, updated_at = NOW()
        WHERE id = ${accountId} AND user_id = ${authData.user.id}
      `;
    }

    return NextResponse.json({ updated: true });
  } catch (error) {
    return serverErrorResponse(error, "Failed to update Drive account");
  }
}

export async function DELETE(request, context) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { accountId } = await context.params;
    const sql = getDb();

    const [existing] = await sql`
      SELECT id, google_email FROM google_drive_connections
      WHERE id = ${accountId} AND user_id = ${authData.user.id}
    `;
    if (!existing) return notFoundResponse("Drive account not found");

    await sql`
      DELETE FROM google_drive_connections
      WHERE id = ${accountId} AND user_id = ${authData.user.id}
    `;

    await logActivity({
      userId: authData.user.id,
      action: "drive.disconnected",
      resourceType: "google_drive",
      resourceId: accountId,
      details: `Disconnected Google Drive (${existing.google_email})`,
    });

    return NextResponse.json({ disconnected: true });
  } catch (error) {
    return serverErrorResponse(error, "Failed to disconnect Drive account");
  }
}
