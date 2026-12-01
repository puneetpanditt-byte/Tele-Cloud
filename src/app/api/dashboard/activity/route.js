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
    const activities = await sql`
      SELECT a.id, a.action, a.resource_type, a.details, a.created_at, p.name AS project_name
      FROM activity_logs a
      LEFT JOIN projects p ON p.id = a.project_id
      WHERE a.user_id = ${authData.user.id}
      ORDER BY a.created_at DESC
      LIMIT 15
    `;

    return NextResponse.json({ activities });
  } catch (error) {
    return serverErrorResponse(error, "Failed to load activity feed");
  }
}
