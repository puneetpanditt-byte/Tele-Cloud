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
import { sanitizeSlug } from "@/lib/security";

export async function GET(request, context) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { projectId } = await context.params;
    const sql = getDb();

    const [project] = await sql`
      SELECT
        p.*,
        COALESCE((SELECT COUNT(*) FROM files f WHERE f.project_id = p.id), 0)::int AS file_count,
        COALESCE((SELECT SUM(f.size_bytes) FROM files f WHERE f.project_id = p.id), 0)::bigint AS storage_used,
        COALESCE((SELECT COUNT(*) FROM usage_logs u WHERE u.project_id = p.id), 0)::int AS api_request_count,
        COALESCE((SELECT COUNT(*) FROM api_keys k WHERE k.project_id = p.id AND k.status = 'active'), 0)::int AS active_keys_count
      FROM projects p
      WHERE p.id = ${projectId} AND p.user_id = ${authData.user.id}
    `;

    if (!project) return notFoundResponse("Project not found");

    const recentFiles = await sql`
      SELECT id, name, mime_type, category, size_bytes, created_at
      FROM files
      WHERE project_id = ${projectId} AND user_id = ${authData.user.id}
      ORDER BY created_at DESC
      LIMIT 5
    `;

    const recentActivity = await sql`
      SELECT id, action, resource_type, details, created_at
      FROM activity_logs
      WHERE project_id = ${projectId} AND user_id = ${authData.user.id}
      ORDER BY created_at DESC
      LIMIT 8
    `;

    const driveConnections = await sql`
      SELECT pdc.id AS assignment_id, pdc.drive_folder_id, pdc.is_default,
             g.id AS drive_connection_id, g.google_email, g.google_name, g.status, g.storage_limit, g.storage_used
      FROM project_drive_connections pdc
      JOIN google_drive_connections g ON g.id = pdc.drive_connection_id
      WHERE pdc.project_id = ${projectId} AND g.user_id = ${authData.user.id}
    `;

    return NextResponse.json({
      project,
      recentFiles,
      recentActivity,
      driveConnections,
    });
  } catch (error) {
    return serverErrorResponse(error, "Failed to load project");
  }
}

export async function PATCH(request, context) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { projectId } = await context.params;
    const body = await request.json();
    const sql = getDb();

    const [existing] = await sql`
      SELECT * FROM projects WHERE id = ${projectId} AND user_id = ${authData.user.id}
    `;
    if (!existing) return notFoundResponse("Project not found");

    const name = body.name !== undefined ? String(body.name).trim() : existing.name;
    const slug = body.slug !== undefined ? sanitizeSlug(body.slug) : existing.slug;
    const description =
      body.description !== undefined
        ? String(body.description).trim()
        : existing.description;
    const status = ["active", "archived"].includes(body.status)
      ? body.status
      : existing.status;

    if (!name || name.length < 2) {
      return badRequestResponse("Project name must be at least 2 characters");
    }
    if (!slug || slug.length < 2) {
      return badRequestResponse("Valid project slug is required");
    }

    if (slug !== existing.slug) {
      const dup = await sql`
        SELECT id FROM projects
        WHERE user_id = ${authData.user.id} AND slug = ${slug} AND id != ${projectId}
      `;
      if (dup.length > 0) {
        return NextResponse.json(
          { error: "Another project already uses this slug" },
          { status: 409 }
        );
      }
    }

    const [updated] = await sql`
      UPDATE projects
      SET name = ${name}, slug = ${slug}, description = ${description}, status = ${status}, updated_at = NOW()
      WHERE id = ${projectId} AND user_id = ${authData.user.id}
      RETURNING *
    `;

    await logActivity({
      userId: authData.user.id,
      projectId: updated.id,
      action: "project.updated",
      resourceType: "project",
      resourceId: updated.id,
      details: `Updated project "${updated.name}"`,
    });

    return NextResponse.json({ project: updated });
  } catch (error) {
    return serverErrorResponse(error, "Failed to update project");
  }
}

export async function DELETE(request, context) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { projectId } = await context.params;
    const sql = getDb();

    const [existing] = await sql`
      SELECT id, name FROM projects WHERE id = ${projectId} AND user_id = ${authData.user.id}
    `;
    if (!existing) return notFoundResponse("Project not found");

    await sql`
      DELETE FROM projects WHERE id = ${projectId} AND user_id = ${authData.user.id}
    `;

    await logActivity({
      userId: authData.user.id,
      action: "project.deleted",
      resourceType: "project",
      resourceId: projectId,
      details: `Deleted project "${existing.name}"`,
    });

    return NextResponse.json({ deleted: true });
  } catch (error) {
    return serverErrorResponse(error, "Failed to delete project");
  }
}
