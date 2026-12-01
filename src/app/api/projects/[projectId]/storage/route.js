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
import { getValidAccessToken, createDriveFolder } from "@/lib/googleDrive";

export async function GET(request, context) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { projectId } = await context.params;
    const sql = getDb();

    const [project] = await sql`
      SELECT id, name, slug FROM projects WHERE id = ${projectId} AND user_id = ${authData.user.id}
    `;
    if (!project) return notFoundResponse("Project not found");

    const assigned = await sql`
      SELECT pdc.id AS assignment_id, pdc.drive_folder_id, pdc.is_default,
             g.id AS drive_connection_id, g.google_email, g.google_name, g.status,
             g.storage_limit, g.storage_used
      FROM project_drive_connections pdc
      JOIN google_drive_connections g ON g.id = pdc.drive_connection_id
      WHERE pdc.project_id = ${projectId} AND g.user_id = ${authData.user.id}
    `;

    const allAccounts = await sql`
      SELECT id, google_email, google_name, status, storage_limit, storage_used, is_default
      FROM google_drive_connections
      WHERE user_id = ${authData.user.id}
    `;

    const [usageRow] = await sql`
      SELECT COALESCE(SUM(size_bytes), 0)::bigint AS project_storage_used,
             COUNT(*)::int AS file_count
      FROM files
      WHERE project_id = ${projectId} AND user_id = ${authData.user.id}
    `;

    return NextResponse.json({
      project,
      assigned,
      allAccounts,
      projectStorageUsed: Number(usageRow?.project_storage_used || 0),
      fileCount: usageRow?.file_count || 0,
    });
  } catch (error) {
    return serverErrorResponse(error, "Failed to load project storage");
  }
}

export async function POST(request, context) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { projectId } = await context.params;
    const body = await request.json();
    const driveConnectionId = body.driveConnectionId;

    if (!driveConnectionId) return badRequestResponse("driveConnectionId is required");

    const sql = getDb();
    const [project] = await sql`
      SELECT id, name, slug FROM projects WHERE id = ${projectId} AND user_id = ${authData.user.id}
    `;
    if (!project) return notFoundResponse("Project not found");

    const [driveConn] = await sql`
      SELECT * FROM google_drive_connections
      WHERE id = ${driveConnectionId} AND user_id = ${authData.user.id}
    `;
    if (!driveConn) return notFoundResponse("Google Drive account not found");

    let driveFolderId = null;
    try {
      const accessToken = await getValidAccessToken(driveConn);
      const folder = await createDriveFolder(
        accessToken,
        project.slug,
        driveConn.root_folder_id || null
      );
      driveFolderId = folder.id;
    } catch {
      driveFolderId = null;
    }

    await sql`
      UPDATE project_drive_connections SET is_default = FALSE WHERE project_id = ${projectId}
    `;

    await sql`
      INSERT INTO project_drive_connections (project_id, drive_connection_id, drive_folder_id, is_default)
      VALUES (${projectId}, ${driveConnectionId}, ${driveFolderId}, TRUE)
      ON CONFLICT (project_id, drive_connection_id) DO UPDATE SET
        is_default = TRUE,
        drive_folder_id = COALESCE(EXCLUDED.drive_folder_id, project_drive_connections.drive_folder_id)
    `;

    await logActivity({
      userId: authData.user.id,
      projectId,
      action: "project.drive_assigned",
      resourceType: "google_drive",
      resourceId: driveConnectionId,
      details: `Assigned ${driveConn.google_email} to ${project.name}`,
    });

    return NextResponse.json({ assigned: true, driveFolderId });
  } catch (error) {
    return serverErrorResponse(error, "Failed to assign Drive account");
  }
}

export async function DELETE(request, context) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { projectId } = await context.params;
    const { searchParams } = new URL(request.url);
    const driveConnectionId = searchParams.get("driveConnectionId");
    if (!driveConnectionId) return badRequestResponse("driveConnectionId is required");

    const sql = getDb();
    const [project] = await sql`
      SELECT id FROM projects WHERE id = ${projectId} AND user_id = ${authData.user.id}
    `;
    if (!project) return notFoundResponse("Project not found");

    await sql`
      DELETE FROM project_drive_connections
      WHERE project_id = ${projectId} AND drive_connection_id = ${driveConnectionId}
    `;

    return NextResponse.json({ removed: true });
  } catch (error) {
    return serverErrorResponse(error, "Failed to remove Drive assignment");
  }
}
