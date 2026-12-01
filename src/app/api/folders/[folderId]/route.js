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

export async function PATCH(request, context) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { folderId } = await context.params;
    const body = await request.json();
    const name = String(body.name || "").trim();

    if (!name) return badRequestResponse("Folder name is required");

    const sql = getDb();
    const [existing] = await sql`
      SELECT * FROM folders WHERE id = ${folderId} AND user_id = ${authData.user.id}
    `;
    if (!existing) return notFoundResponse("Folder not found");

    const [updated] = await sql`
      UPDATE folders SET name = ${name}, updated_at = NOW()
      WHERE id = ${folderId} AND user_id = ${authData.user.id}
      RETURNING *
    `;

    await logActivity({
      userId: authData.user.id,
      projectId: existing.project_id,
      action: "folder.renamed",
      resourceType: "folder",
      resourceId: folderId,
      details: `Renamed folder to "${name}"`,
    });

    return NextResponse.json({ folder: updated });
  } catch (error) {
    return serverErrorResponse(error, "Failed to rename folder");
  }
}

export async function DELETE(request, context) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { folderId } = await context.params;
    const sql = getDb();

    const [existing] = await sql`
      SELECT id, project_id, name FROM folders WHERE id = ${folderId} AND user_id = ${authData.user.id}
    `;
    if (!existing) return notFoundResponse("Folder not found");

    await sql`DELETE FROM folders WHERE id = ${folderId} AND user_id = ${authData.user.id}`;

    await logActivity({
      userId: authData.user.id,
      projectId: existing.project_id,
      action: "folder.deleted",
      resourceType: "folder",
      resourceId: folderId,
      details: `Deleted folder "${existing.name}"`,
    });

    return NextResponse.json({ deleted: true });
  } catch (error) {
    return serverErrorResponse(error, "Failed to delete folder");
  }
}
