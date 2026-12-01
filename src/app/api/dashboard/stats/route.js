import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSchema } from "@/lib/schema";
import {
  getServerSession,
  unauthorizedResponse,
  serverErrorResponse,
} from "@/lib/auth/session";

export async function GET() {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const sql = getDb();
    const userId = authData.user.id;

    const [counts] = await sql`
      SELECT
        (SELECT COUNT(*)::int FROM projects WHERE user_id = ${userId} AND status = 'active') AS total_projects,
        (SELECT COUNT(*)::int FROM files WHERE user_id = ${userId}) AS total_files,
        (SELECT COALESCE(SUM(size_bytes), 0)::bigint FROM files WHERE user_id = ${userId}) AS storage_used,
        (SELECT COUNT(*)::int FROM usage_logs WHERE user_id = ${userId}) AS api_requests,
        (SELECT COUNT(*)::int FROM google_drive_connections WHERE user_id = ${userId} AND status = 'connected') AS connected_drives,
        (SELECT COUNT(*)::int FROM api_keys WHERE user_id = ${userId} AND status = 'active') AS active_api_keys
    `;

    const recentProjects = await sql`
      SELECT p.id, p.name, p.slug, p.status, p.environment, p.created_at,
             COALESCE((SELECT COUNT(*) FROM files f WHERE f.project_id = p.id), 0)::int AS file_count
      FROM projects p
      WHERE p.user_id = ${userId}
      ORDER BY p.created_at DESC
      LIMIT 4
    `;

    const recentFiles = await sql`
      SELECT f.id, f.name, f.mime_type, f.category, f.size_bytes, f.created_at, p.name AS project_name
      FROM files f
      JOIN projects p ON p.id = f.project_id
      WHERE f.user_id = ${userId}
      ORDER BY f.created_at DESC
      LIMIT 5
    `;

    return NextResponse.json({
      user: {
        id: authData.user.id,
        name: authData.user.name || "TeleCloud User",
        email: authData.user.email,
      },
      stats: {
        totalProjects: counts?.total_projects || 0,
        totalFiles: counts?.total_files || 0,
        storageUsed: Number(counts?.storage_used || 0),
        apiRequests: counts?.api_requests || 0,
        connectedDrives: counts?.connected_drives || 0,
        activeApiKeys: counts?.active_api_keys || 0,
      },
      recentProjects,
      recentFiles,
    });
  } catch (error) {
    return serverErrorResponse(error, "Failed to load dashboard stats");
  }
}
