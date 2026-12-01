import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSchema } from "@/lib/schema";
import {
  getServerSession,
  unauthorizedResponse,
  serverErrorResponse,
} from "@/lib/auth/session";

export async function GET(request) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { searchParams } = new URL(request.url);
    const days = Math.min(Math.max(Number(searchParams.get("days") || 30), 1), 365);

    const sql = getDb();
    const [summary] = await sql`
      SELECT
        COUNT(*)::int AS total_requests,
        COUNT(*) FILTER (WHERE status_code < 400)::int AS successful_requests,
        COUNT(*) FILTER (WHERE status_code >= 400)::int AS failed_requests,
        COALESCE(SUM(bytes_uploaded), 0)::bigint AS uploaded_bytes,
        COALESCE(SUM(bytes_downloaded), 0)::bigint AS downloaded_bytes
      FROM usage_logs
      WHERE user_id = ${authData.user.id}
        AND created_at >= NOW() - (${days} || ' days')::interval
    `;

    const [storageRow] = await sql`
      SELECT COALESCE(SUM(size_bytes), 0)::bigint AS storage_used
      FROM files
      WHERE user_id = ${authData.user.id}
    `;

    const daily = await sql`
      SELECT
        TO_CHAR(DATE_TRUNC('day', created_at), 'YYYY-MM-DD') AS day,
        COUNT(*)::int AS requests,
        COALESCE(SUM(bytes_uploaded), 0)::bigint AS uploaded_bytes,
        COALESCE(SUM(bytes_downloaded), 0)::bigint AS downloaded_bytes
      FROM usage_logs
      WHERE user_id = ${authData.user.id}
        AND created_at >= NOW() - (${days} || ' days')::interval
      GROUP BY DATE_TRUNC('day', created_at)
      ORDER BY day ASC
    `;

    const byProject = await sql`
      SELECT
        p.id, p.name, p.slug,
        COUNT(u.id)::int AS requests,
        COALESCE(SUM(u.bytes_uploaded), 0)::bigint AS uploaded_bytes,
        COALESCE(SUM(u.bytes_downloaded), 0)::bigint AS downloaded_bytes
      FROM projects p
      LEFT JOIN usage_logs u ON u.project_id = p.id
        AND u.created_at >= NOW() - (${days} || ' days')::interval
      WHERE p.user_id = ${authData.user.id}
      GROUP BY p.id, p.name, p.slug
      ORDER BY requests DESC
    `;

    return NextResponse.json({
      summary: {
        ...summary,
        storage_used: Number(storageRow?.storage_used || 0),
      },
      daily,
      byProject,
    });
  } catch (error) {
    return serverErrorResponse(error, "Failed to load usage analytics");
  }
}
