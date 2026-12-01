import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSchema, logActivity } from "@/lib/schema";
import {
  getServerSession,
  unauthorizedResponse,
  badRequestResponse,
  notFoundResponse,
  serverErrorResponse,
} from "@/lib/auth/session";
import {
  getValidAccessToken,
  deleteDriveFile,
  renameDriveFile,
} from "@/lib/googleDrive";

export async function GET(request, context) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { fileId } = await context.params;
    const sql = getDb();

    const [file] = await sql`
      SELECT f.*, p.name AS project_name
      FROM files f
      JOIN projects p ON p.id = f.project_id
      WHERE f.id = ${fileId} AND f.user_id = ${authData.user.id}
    `;
    if (!file) return notFoundResponse("File not found");

    return NextResponse.json({ file });
  } catch (error) {
    return serverErrorResponse(error, "Failed to load file");
  }
}

export async function PATCH(request, context) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { fileId } = await context.params;
    const body = await request.json();
    const newName = String(body.name || "").trim();
    const folderId = body.folderId !== undefined ? body.folderId : undefined;

    const sql = getDb();
    const [existing] = await sql`
      SELECT * FROM files WHERE id = ${fileId} AND user_id = ${authData.user.id}
    `;
    if (!existing) return notFoundResponse("File not found");

    if (body.name !== undefined && !newName) {
      return badRequestResponse("File name cannot be empty");
    }

    const finalName = newName || existing.name;
    const finalFolderId = folderId !== undefined ? folderId : existing.folder_id;

    if (newName && existing.drive_file_id && existing.drive_connection_id) {
      const [driveConn] = await sql`
        SELECT * FROM google_drive_connections WHERE id = ${existing.drive_connection_id}
      `;
      if (driveConn) {
        try {
          const accessToken = await getValidAccessToken(driveConn);
          await renameDriveFile(accessToken, existing.drive_file_id, finalName);
        } catch {
          // Continue metadata update
        }
      }
    }

    const [updated] = await sql`
      UPDATE files
      SET name = ${finalName}, folder_id = ${finalFolderId}, updated_at = NOW()
      WHERE id = ${fileId} AND user_id = ${authData.user.id}
      RETURNING *
    `;

    await logActivity({
      userId: authData.user.id,
      projectId: existing.project_id,
      action: "file.updated",
      resourceType: "file",
      resourceId: fileId,
      details: `Updated file "${updated.name}"`,
    });

    return NextResponse.json({ file: updated });
  } catch (error) {
    return serverErrorResponse(error, "Failed to update file");
  }
}

export async function DELETE(request, context) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { fileId } = await context.params;
    const sql = getDb();

    const [existing] = await sql`
      SELECT * FROM files WHERE id = ${fileId} AND user_id = ${authData.user.id}
    `;
    if (!existing) return notFoundResponse("File not found");

    if (existing.drive_file_id && existing.drive_connection_id) {
      const [driveConn] = await sql`
        SELECT * FROM google_drive_connections WHERE id = ${existing.drive_connection_id}
      `;
      if (driveConn) {
        try {
          const accessToken = await getValidAccessToken(driveConn);
          await deleteDriveFile(accessToken, existing.drive_file_id);
        } catch {
          // Proceed with DB cleanup
        }
      }
    }

    await sql`DELETE FROM files WHERE id = ${fileId} AND user_id = ${authData.user.id}`;

    await logActivity({
      userId: authData.user.id,
      projectId: existing.project_id,
      action: "file.deleted",
      resourceType: "file",
      resourceId: fileId,
      details: `Deleted file "${existing.name}"`,
    });

    return NextResponse.json({ deleted: true });
  } catch (error) {
    return serverErrorResponse(error, "Failed to delete file");
  }
}
