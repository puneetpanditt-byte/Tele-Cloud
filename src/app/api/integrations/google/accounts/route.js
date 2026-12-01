import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSchema } from "@/lib/schema";
import {
  getServerSession,
  unauthorizedResponse,
  serverErrorResponse,
} from "@/lib/auth/session";
import { isGoogleOAuthConfigured } from "@/lib/googleDrive";

export async function GET() {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const sql = getDb();
    const accounts = await sql`
      SELECT
        g.id, g.google_email, g.google_name, g.root_folder_id,
        g.storage_limit, g.storage_used, g.is_default, g.status,
        g.connected_at, g.updated_at,
        COALESCE(
          (
            SELECT json_agg(json_build_object('id', p.id, 'name', p.name, 'slug', p.slug))
            FROM project_drive_connections pdc
            JOIN projects p ON p.id = pdc.project_id
            WHERE pdc.drive_connection_id = g.id
          ),
          '[]'::json
        ) AS assigned_projects
      FROM google_drive_connections g
      WHERE g.user_id = ${authData.user.id}
      ORDER BY g.is_default DESC, g.connected_at DESC
    `;

    return NextResponse.json({
      accounts,
      oauthConfigured: isGoogleOAuthConfigured(),
    });
  } catch (error) {
    return serverErrorResponse(error, "Failed to load Google Drive accounts");
  }
}
