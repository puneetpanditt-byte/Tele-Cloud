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

export async function GET(request) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId") || "";
    const parentId = searchParams.get("parentId") || "";
    const search = searchParams.get("search")?.trim().toLowerCase() || "";

    const sql = getDb();
    let folders = await sql`
      SELECT f.*, p.name AS project_name,
             COALESCE((SELECT COUNT(*) FROM files fl WHERE fl.folder_id = f.id), 0)::int AS file_count
      FROM folders f
      JOIN projects p ON p.id = f.project_id
      WHERE f.user_id = ${authData.user.id}
      ORDER BY f.name ASC
    `;

    if (projectId) {
      folders = folders.filter((f) => f.project_id === projectId);
    }
    if (parentId === "root") {
      folders = folders.filter((f) => !f.parent_id);
    } else if (parentId) {
      folders = folders.filter((f) => f.parent_id === parentId);
    }
    if (search) {
      folders = folders.filter((f) => f.name.toLowerCase().includes(search));
    }

    return NextResponse.json({ folders });
  } catch (error) {
    return serverErrorResponse(error, "Failed to load folders");
  }
}

export async function POST(request) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const body = await request.json();
    const name = String(body.name || "").trim();
    const projectId = body.projectId;
    const parentId = body.parentId || null;

    if (!name) return badRequestResponse("Folder name is required");
    if (!projectId) return badRequestResponse("projectId is required");

    const sql = getDb();
    const [project] = await sql`
      SELECT id FROM projects WHERE id = ${projectId} AND user_id = ${authData.user.id}
    `;
    if (!project) return notFoundResponse("Project not found");

    const [folder] = await sql`
      INSERT INTO folders (user_id, project_id, parent_id, name)
      VALUES (${authData.user.id}, ${projectId}, ${parentId}, ${name})
      RETURNING *
    `;

    await logActivity({
      userId: authData.user.id,
      projectId,
      action: "folder.created",
      resourceType: "folder",
      resourceId: folder.id,
      details: `Created folder "${name}"`,
    });

    return NextResponse.json({ folder }, { status: 201 });
  } catch (error) {
    return serverErrorResponse(error, "Failed to create folder");
  }
}
