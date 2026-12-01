import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSchema } from "@/lib/schema";
import {
  getValidAccessToken,
  findOrCreateDriveFolder,
  uploadFileToDrive,
} from "@/lib/googleDrive";

export async function GET() {
  try {
    await ensureSchema();
    const sql = getDb();

    const dueProjects = await sql`
      SELECT * FROM projects
      WHERE backup_enabled = TRUE
        AND (
          last_backup_at IS NULL
          OR last_backup_at <= NOW() - (backup_interval_days || ' days')::interval
        )
    `;

    let backedUpCount = 0;
    for (const project of dueProjects) {
      const [driveAssignment] = await sql`
        SELECT pdc.drive_folder_id, g.*
        FROM project_drive_connections pdc
        JOIN google_drive_connections g ON g.id = pdc.drive_connection_id
        WHERE pdc.project_id = ${project.id}
        ORDER BY pdc.is_default DESC
        LIMIT 1
      `;
      if (!driveAssignment) continue;

      try {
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
          FROM files WHERE project_id = ${project.id}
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
          name: `cron-backup-${stamp}.json`,
          mimeType: "application/json",
          buffer: Buffer.from(snapshot, "utf8"),
          parentFolderId: backupFolder.id,
        });
        await sql`
          UPDATE projects SET last_backup_at = NOW() WHERE id = ${project.id}
        `;
        backedUpCount++;
      } catch {
        // continue to next project
      }
    }

    return NextResponse.json({ checked: dueProjects.length, backedUpCount });
  } catch (error) {
    return NextResponse.json({ error: error?.message || "Cron failed" }, { status: 500 });
  }
}
