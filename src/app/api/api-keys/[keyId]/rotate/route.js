import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSchema, logActivity } from "@/lib/schema";
import {
  getServerSession,
  unauthorizedResponse,
  notFoundResponse,
  serverErrorResponse,
} from "@/lib/auth/session";
import { generateApiKey } from "@/lib/security";

export async function POST(request, context) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const { keyId } = await context.params;
    const sql = getDb();

    const [existing] = await sql`
      SELECT * FROM api_keys WHERE id = ${keyId} AND user_id = ${authData.user.id}
    `;
    if (!existing) return notFoundResponse("API key not found");

    const { fullKey, keyHash, keyPrefix } = generateApiKey(existing.environment);

    const [rotated] = await sql`
      UPDATE api_keys
      SET key_hash = ${keyHash}, key_prefix = ${keyPrefix}, status = 'active'
      WHERE id = ${keyId} AND user_id = ${authData.user.id}
      RETURNING id, project_id, name, key_prefix, environment, permissions, status, expires_at, last_used_at, created_at
    `;

    await logActivity({
      userId: authData.user.id,
      projectId: existing.project_id,
      action: "api_key.rotated",
      resourceType: "api_key",
      resourceId: keyId,
      details: `Rotated API key "${existing.name}"`,
    });

    return NextResponse.json({ apiKey: rotated, secretKey: fullKey });
  } catch (error) {
    return serverErrorResponse(error, "Failed to rotate API key");
  }
}
