import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSchema, logActivity } from "@/lib/schema";
import { decryptToken } from "@/lib/security";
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

    const { keyId } = await context.params;
    const sql = getDb();
    const [existing] = await sql`
      SELECT id, name, key_prefix, encrypted_key, environment, status, created_at
      FROM api_keys
      WHERE id = ${keyId} AND user_id = ${authData.user.id}
    `;
    if (!existing) return notFoundResponse("API key not found");

    const secretKey = existing.encrypted_key
      ? decryptToken(existing.encrypted_key)
      : null;

    return NextResponse.json({
      apiKey: {
        id: existing.id,
        name: existing.name,
        key_prefix: existing.key_prefix,
        environment: existing.environment,
        status: existing.status,
        created_at: existing.created_at,
      },
      secretKey,
    });
  } catch (error) {
    return serverErrorResponse(error, "Failed to load API key");
  }
}

export async function PATCH(request, context) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { keyId } = await context.params;
    const body = await request.json();
    const sql = getDb();

    const [existing] = await sql`
      SELECT * FROM api_keys WHERE id = ${keyId} AND user_id = ${authData.user.id}
    `;
    if (!existing) return notFoundResponse("API key not found");

    const name = body.name !== undefined ? String(body.name).trim() : existing.name;
    const status = ["active", "revoked"].includes(body.status)
      ? body.status
      : existing.status;

    if (!name || name.length < 2) {
      return badRequestResponse("API key name must be at least 2 characters");
    }

    const [updated] = await sql`
      UPDATE api_keys
      SET name = ${name}, status = ${status}
      WHERE id = ${keyId} AND user_id = ${authData.user.id}
      RETURNING id, project_id, name, key_prefix, environment, permissions, status, expires_at, last_used_at, created_at
    `;

    await logActivity({
      userId: authData.user.id,
      projectId: existing.project_id,
      action: status === "revoked" ? "api_key.revoked" : "api_key.updated",
      resourceType: "api_key",
      resourceId: keyId,
      details: `${status === "revoked" ? "Revoked" : "Updated"} API key "${updated.name}"`,
    });

    return NextResponse.json({ apiKey: updated });
  } catch (error) {
    return serverErrorResponse(error, "Failed to update API key");
  }
}

export async function DELETE(request, context) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { keyId } = await context.params;
    const sql = getDb();

    const [existing] = await sql`
      SELECT id, project_id, name FROM api_keys WHERE id = ${keyId} AND user_id = ${authData.user.id}
    `;
    if (!existing) return notFoundResponse("API key not found");

    await sql`
      UPDATE api_keys SET status = 'revoked' WHERE id = ${keyId} AND user_id = ${authData.user.id}
    `;

    await logActivity({
      userId: authData.user.id,
      projectId: existing.project_id,
      action: "api_key.revoked",
      resourceType: "api_key",
      resourceId: keyId,
      details: `Revoked API key "${existing.name}"`,
    });

    return NextResponse.json({ revoked: true });
  } catch (error) {
    return serverErrorResponse(error, "Failed to revoke API key");
  }
}
