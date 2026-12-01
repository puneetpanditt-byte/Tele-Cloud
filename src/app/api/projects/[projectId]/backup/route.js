import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSchema, logActivity } from "@/lib/schema";
import {
  getServerSession,
  unauthorizedResponse,
  notFoundResponse,
  serverErrorResponse,
} from "@/lib/auth/session";
import {
  getValidAccessToken,
  findOrCreateDriveFolder,
  uploadFileToDrive,
} from "@/lib/googleDrive";

export async function POST(request, context) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { projectId } = await context.params;
    const body = await request.json();
    const sql = getDb();

    const [project] = await sql`
      SELECT * FROM projects WHERE id = ${projectId} AND user_id = ${authData.user.id}
    `;
    if (!project) return notFoundResponse("Project not found");

    if (body.action === "configure") {
      const enabled = Boolean(body.backup_enabled);
      const intervalDays = Math.max(1, Math.min(90, Number(body.backup_interval_days || 3)));
      const [updated] = await sql`
        UPDATE projects
        SET backup_enabled = ${enabled}, backup_interval_days = ${intervalDays}, updated_at = NOW()
        WHERE id = ${projectId} AND user_id = ${authData.user.id}
        RETURNING id, backup_enabled, backup_interval_days, last_backup_at
      `;
      return NextResponse.json({ project: updated });
    }

    // Run immediate backup to Google Drive -> TeleCloud/<project>/backup/
    const [driveAssignment] = await sql`
      SELECT pdc.drive_folder_id, g.*
      FROM project_drive_connections pdc
      JOIN google_drive_connections g ON g.id = pdc.drive_connection_id
      WHERE pdc.project_id = ${projectId} AND g.user_id = ${authData.user.id}
      ORDER BY pdc.is_default DESC
      LIMIT 1
    `;

    if (driveAssignment) {
      const accessToken = await getValidAccessToken(driveAssignment);
      const projectParentId =
        driveAssignment.drive_folder_id || driveAssignment.root_folder_id || null;
      const backupFolder = await findOrCreateDriveFolder(
        accessToken,
        "backup",
        projectParentId
      );

      const files = await sql`
        SELECT id, name, category, mime_type, size_bytes, drive_file_id, created_at
        FROM files
        WHERE project_id = ${projectId} AND user_id = ${authData.user.id}
      `;

      const snapshot = JSON.stringify(
        {
          project: { id: project.id, name: project.name, slug: project.slug },
          backedUpAt: new Date().toISOString(),
          fileCount: files.length,
          files,
        },
        null,
        2
      );

      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      await uploadFileToDrive(accessToken, {
        name: `backup-${stamp}.json`,
        mimeType: "application/json",
        buffer: Buffer.from(snapshot, "utf8"),
        parentFolderId: backupFolder.id,
      });
    }

    const [updated] = await sql`
      UPDATE projects SET last_backup_at = NOW(), updated_at = NOW()
      WHERE id = ${projectId} AND user_id = ${authData.user.id}
      RETURNING id, backup_enabled, backup_interval_days, last_backup_at
    `;

    await logActivity({
      userId: authData.user.id,
      projectId,
      action: "project.backup",
      resourceType: "project",
      resourceId: projectId,
      details: `Created backup in Google Drive /backup folder for "${project.name}"`,
    });

    return NextResponse.json({ project: updated, backedUp: true });
  } catch (error) {
    return serverErrorResponse(error, "Backup failed");
  }
}
