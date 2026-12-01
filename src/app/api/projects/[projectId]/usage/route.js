import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSchema } from "@/lib/schema";
import {
  getServerSession,
  unauthorizedResponse,
  notFoundResponse,
  serverErrorResponse,
} from "@/lib/auth/session";

export async function GET(request, context) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { projectId } = await context.params;
    const sql = getDb();

    const [project] = await sql`
      SELECT id, name FROM projects WHERE id = ${projectId} AND user_id = ${authData.user.id}
    `;
    if (!project) return notFoundResponse("Project not found");

    const [summary] = await sql`
      SELECT
        COUNT(*)::int AS total_requests,
        COUNT(*) FILTER (WHERE status_code < 400)::int AS successful_requests,
        COUNT(*) FILTER (WHERE status_code >= 400)::int AS failed_requests,
        COALESCE(SUM(bytes_uploaded), 0)::bigint AS uploaded_bytes,
        COALESCE(SUM(bytes_downloaded), 0)::bigint AS downloaded_bytes
      FROM usage_logs
      WHERE project_id = ${projectId} AND user_id = ${authData.user.id}
    `;

    const [storageRow] = await sql`
      SELECT COALESCE(SUM(size_bytes), 0)::bigint AS storage_used
      FROM files
      WHERE project_id = ${projectId} AND user_id = ${authData.user.id}
    `;

    const daily = await sql`
      SELECT
        TO_CHAR(DATE_TRUNC('day', created_at), 'YYYY-MM-DD') AS day,
        COUNT(*)::int AS requests,
        COALESCE(SUM(bytes_uploaded), 0)::bigint AS uploaded_bytes,
        COALESCE(SUM(bytes_downloaded), 0)::bigint AS downloaded_bytes
      FROM usage_logs
      WHERE project_id = ${projectId} AND user_id = ${authData.user.id}
        AND created_at >= NOW() - INTERVAL '30 days'
      GROUP BY DATE_TRUNC('day', created_at)
      ORDER BY day ASC
    `;

    return NextResponse.json({
      project,
      summary: {
        ...summary,
        storage_used: Number(storageRow?.storage_used || 0),
      },
      daily,
    });
  } catch (error) {
    return serverErrorResponse(error, "Failed to load project usage");
  }
}
