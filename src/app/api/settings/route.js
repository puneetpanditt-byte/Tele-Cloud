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
    const [settings] = await sql`
      SELECT * FROM user_settings WHERE user_id = ${authData.user.id}
    `;

    return NextResponse.json({
      settings: settings || {
        user_id: authData.user.id,
        theme: "light",
        email_notifications: true,
        security_alerts: true,
      },
      user: {
        id: authData.user.id,
        name: authData.user.name || "",
        email: authData.user.email || "",
        createdAt: authData.user.createdAt || null,
      },
    });
  } catch (error) {
    return serverErrorResponse(error, "Failed to load settings");
  }
}

export async function PATCH(request) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();
    await ensureSchema();

    const body = await request.json();
    const theme = body.theme === "dark" ? "dark" : "light";
    const emailNotifications = body.email_notifications !== false;
    const securityAlerts = body.security_alerts !== false;

    const sql = getDb();
    const [updated] = await sql`
      INSERT INTO user_settings (user_id, theme, email_notifications, security_alerts, updated_at)
      VALUES (${authData.user.id}, ${theme}, ${emailNotifications}, ${securityAlerts}, NOW())
      ON CONFLICT (user_id) DO UPDATE SET
        theme = EXCLUDED.theme,
        email_notifications = EXCLUDED.email_notifications,
        security_alerts = EXCLUDED.security_alerts,
        updated_at = NOW()
      RETURNING *
    `;

    return NextResponse.json({ settings: updated });
  } catch (error) {
    return serverErrorResponse(error, "Failed to save settings");
  }
}
