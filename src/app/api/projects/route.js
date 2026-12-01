import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSchema, logActivity, createNotification } from "@/lib/schema";
import {
  getServerSession,
  unauthorizedResponse,
  badRequestResponse,
  serverErrorResponse,
} from "@/lib/auth/session";
import { sanitizeSlug, checkRateLimit } from "@/lib/security";

export async function GET(request) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() || "";
    const status = searchParams.get("status") || "all";
    const sort = searchParams.get("sort") || "newest";

    const sql = getDb();
    let rows = await sql`
      SELECT
        p.*,
        COALESCE((SELECT COUNT(*) FROM files f WHERE f.project_id = p.id), 0)::int AS file_count,
        COALESCE((SELECT SUM(f.size_bytes) FROM files f WHERE f.project_id = p.id), 0)::bigint AS storage_used,
        COALESCE((SELECT COUNT(*) FROM usage_logs u WHERE u.project_id = p.id), 0)::int AS api_request_count,
        COALESCE((SELECT COUNT(*) FROM api_keys k WHERE k.project_id = p.id AND k.status = 'active'), 0)::int AS active_keys_count,
        (
          SELECT g.google_email
          FROM project_drive_connections pdc
          JOIN google_drive_connections g ON g.id = pdc.drive_connection_id
          WHERE pdc.project_id = p.id AND pdc.is_default = TRUE
          LIMIT 1
        ) AS drive_email
      FROM projects p
      WHERE p.user_id = ${authData.user.id}
      ORDER BY p.created_at DESC
    `;

    if (search) {
      const q = search.toLowerCase();
      rows = rows.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.slug.toLowerCase().includes(q) ||
          (r.description || "").toLowerCase().includes(q)
      );
    }

    if (status !== "all") {
      rows = rows.filter((r) => r.status === status);
    }

    if (sort === "name") {
      rows.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === "oldest") {
      rows.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    }

    return NextResponse.json({ projects: rows });
  } catch (error) {
    return serverErrorResponse(error, "Failed to load projects");
  }
}

export async function POST(request) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();

    const rl = checkRateLimit(`projects:create:${authData.user.id}`, 20, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }

    await ensureSchema();
    const body = await request.json();
    const name = String(body.name || "").trim();
    const slug = sanitizeSlug(body.slug || name);
    const description = String(body.description || "").trim();
    const environment = "production";
    const driveConnectionId = body.driveConnectionId || null;

    if (!name || name.length < 2) {
      return badRequestResponse("Project name must be at least 2 characters");
    }
    if (!slug || slug.length < 2) {
      return badRequestResponse("Valid project slug is required");
    }

    const sql = getDb();
    const connectedDrives = await sql`
      SELECT id FROM google_drive_connections
      WHERE user_id = ${authData.user.id} AND status = 'connected'
      LIMIT 1
    `;
    if (connectedDrives.length === 0) {
      return badRequestResponse(
        "Please connect a Google Drive account first before creating a project."
      );
    }
    const existing = await sql`
      SELECT id FROM projects WHERE user_id = ${authData.user.id} AND slug = ${slug}
    `;
    if (existing.length > 0) {
      return NextResponse.json(
        { error: "A project with this slug already exists" },
        { status: 409 }
      );
    }

    const [project] = await sql`
      INSERT INTO projects (user_id, name, slug, description, environment)
      VALUES (${authData.user.id}, ${name}, ${slug}, ${description}, ${environment})
      RETURNING *
    `;

    if (driveConnectionId) {
      const [driveConn] = await sql`
        SELECT id FROM google_drive_connections
        WHERE id = ${driveConnectionId} AND user_id = ${authData.user.id}
      `;
      if (driveConn) {
        await sql`
          INSERT INTO project_drive_connections (project_id, drive_connection_id, is_default)
          VALUES (${project.id}, ${driveConn.id}, TRUE)
          ON CONFLICT (project_id, drive_connection_id) DO NOTHING
        `;
      }
    }

    await logActivity({
      userId: authData.user.id,
      projectId: project.id,
      action: "project.created",
      resourceType: "project",
      resourceId: project.id,
      details: `Created project "${project.name}"`,
    });

    await createNotification({
      userId: authData.user.id,
      title: "Project Created",
      message: `Project "${project.name}" (${project.slug}) is ready.`,
      type: "success",
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    return serverErrorResponse(error, "Failed to create project");
  }
}
