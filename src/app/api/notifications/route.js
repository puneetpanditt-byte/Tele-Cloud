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
    const notifications = await sql`
      SELECT id, title, message, type, is_read, created_at
      FROM notifications
      WHERE user_id = ${authData.user.id}
      ORDER BY created_at DESC
      LIMIT 20
    `;

    return NextResponse.json({ notifications });
  } catch (error) {
    return serverErrorResponse(error, "Failed to load notifications");
  }
}

export async function PATCH() {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const sql = getDb();
    await sql`
      UPDATE notifications SET is_read = TRUE WHERE user_id = ${authData.user.id}
    `;

    return NextResponse.json({ updated: true });
  } catch (error) {
    return serverErrorResponse(error, "Failed to mark notifications as read");
  }
}
