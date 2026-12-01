import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSchema, logActivity, createNotification } from "@/lib/schema";
import {
  getServerSession,
  unauthorizedResponse,
  badRequestResponse,
  notFoundResponse,
  serverErrorResponse,
} from "@/lib/auth/session";
import { generateApiKey, encryptToken } from "@/lib/security";

export async function GET(request) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId") || "";
    const environment = searchParams.get("environment") || "all";
    const search = searchParams.get("search")?.trim().toLowerCase() || "";

    const sql = getDb();
    let keys = await sql`
      SELECT k.id, k.project_id, k.name, k.key_prefix, k.environment, k.permissions,
             k.status, k.expires_at, k.last_used_at, k.created_at, p.name AS project_name
      FROM api_keys k
      JOIN projects p ON p.id = k.project_id
      WHERE k.user_id = ${authData.user.id}
      ORDER BY k.created_at DESC
    `;

    if (projectId) {
      keys = keys.filter((k) => k.project_id === projectId);
    }
    if (environment !== "all") {
      keys = keys.filter((k) => k.environment === environment);
    }
    if (search) {
      keys = keys.filter(
        (k) =>
          k.name.toLowerCase().includes(search) ||
          k.project_name.toLowerCase().includes(search) ||
          k.key_prefix.toLowerCase().includes(search)
      );
    }

    return NextResponse.json({ apiKeys: keys });
  } catch (error) {
    return serverErrorResponse(error, "Failed to load API keys");
  }
}

export async function POST(request) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const body = await request.json();
    const projectId = body.projectId;
    const name = String(body.name || "").trim();
    const environment = "live";
    const permissions = Array.isArray(body.permissions)
      ? body.permissions
      : ["read", "write"];
    const expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;

    if (!projectId) return badRequestResponse("projectId is required");
    if (!name || name.length < 2) {
      return badRequestResponse("API key name must be at least 2 characters");
    }

    const sql = getDb();
    const connectedDrives = await sql`
      SELECT id FROM google_drive_connections
      WHERE user_id = ${authData.user.id} AND status = 'connected'
      LIMIT 1
    `;
    if (connectedDrives.length === 0) {
      return badRequestResponse(
        "Please connect a Google Drive account first before generating an API key."
      );
    }
    const [project] = await sql`
      SELECT id, name FROM projects WHERE id = ${projectId} AND user_id = ${authData.user.id}
    `;
    if (!project) return notFoundResponse("Project not found");

    const { fullKey, keyHash, keyPrefix } = generateApiKey(environment);
    const encryptedKey = encryptToken(fullKey);

    const [created] = await sql`
      INSERT INTO api_keys (user_id, project_id, name, key_prefix, key_hash, encrypted_key, environment, permissions, expires_at)
      VALUES (${authData.user.id}, ${projectId}, ${name}, ${keyPrefix}, ${keyHash}, ${encryptedKey}, ${environment}, ${JSON.stringify(permissions)}::jsonb, ${expiresAt})
      RETURNING id, project_id, name, key_prefix, environment, permissions, status, expires_at, last_used_at, created_at
    `;

    await logActivity({
      userId: authData.user.id,
      projectId,
      action: "api_key.created",
      resourceType: "api_key",
      resourceId: created.id,
      details: `Generated ${environment} API key "${name}"`,
    });

    await createNotification({
      userId: authData.user.id,
      title: "API Key Created",
      message: `New ${environment} key "${name}" created for ${project.name}.`,
      type: "info",
    });

    return NextResponse.json(
      { apiKey: created, secretKey: fullKey },
      { status: 201 }
    );
  } catch (error) {
    return serverErrorResponse(error, "Failed to create API key");
  }
}
