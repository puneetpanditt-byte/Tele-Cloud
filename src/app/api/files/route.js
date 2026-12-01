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
    const projectId = searchParams.get("projectId") || "";
    const folderId = searchParams.get("folderId") || "";
    const category = searchParams.get("category") || "all";
    const search = searchParams.get("search")?.trim().toLowerCase() || "";
    const sort = searchParams.get("sort") || "newest";

    const sql = getDb();
    let files = await sql`
      SELECT
        f.*,
        p.name AS project_name,
        g.google_email AS drive_email
      FROM files f
      JOIN projects p ON p.id = f.project_id
      LEFT JOIN google_drive_connections g ON g.id = f.drive_connection_id
      WHERE f.user_id = ${authData.user.id}
      ORDER BY f.created_at DESC
    `;

    if (projectId) {
      files = files.filter((f) => f.project_id === projectId);
    }
    if (folderId) {
      files = files.filter((f) => f.folder_id === folderId);
    }
    if (category !== "all") {
      files = files.filter((f) => f.category === category);
    }
    if (search) {
      files = files.filter(
        (f) =>
          f.name.toLowerCase().includes(search) ||
          f.mime_type.toLowerCase().includes(search) ||
          f.project_name.toLowerCase().includes(search)
      );
    }

    if (sort === "name") {
      files.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === "size") {
      files.sort((a, b) => Number(b.size_bytes) - Number(a.size_bytes));
    }

    return NextResponse.json({ files });
  } catch (error) {
    return serverErrorResponse(error, "Failed to load files");
  }
}
