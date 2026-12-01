import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSchema } from "@/lib/schema";
import {
  getServerSession,
  unauthorizedResponse,
  badRequestResponse,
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
    const presets = await sql`
      SELECT * FROM upload_presets
      WHERE project_id = ${projectId} AND user_id = ${authData.user.id}
      ORDER BY created_at DESC
    `;
    return NextResponse.json({ presets });
  } catch (error) {
    return serverErrorResponse(error, "Failed to load upload presets");
  }
}

export async function POST(request, context) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { projectId } = await context.params;
    const body = await request.json();
    const name = String(body.name || "").trim();
    const maxSizeMb = Math.min(500, Math.max(1, Number(body.max_size_mb || 100)));
    const defaultFolder = String(body.default_folder || "other").trim();
    const autoOptimize = body.auto_optimize !== false;

    if (!name) return badRequestResponse("Preset name is required");

    const sql = getDb();
    const [project] = await sql`
      SELECT id FROM projects WHERE id = ${projectId} AND user_id = ${authData.user.id}
    `;
    if (!project) return notFoundResponse("Project not found");

    const [preset] = await sql`
      INSERT INTO upload_presets (user_id, project_id, name, max_size_mb, default_folder, auto_optimize)
      VALUES (${authData.user.id}, ${projectId}, ${name}, ${maxSizeMb}, ${defaultFolder}, ${autoOptimize})
      RETURNING *
    `;

    return NextResponse.json({ preset }, { status: 201 });
  } catch (error) {
    return serverErrorResponse(error, "Failed to create upload preset");
  }
}
