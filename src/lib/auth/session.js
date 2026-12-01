import { auth } from "@/lib/auth/server";
import { NextResponse } from "next/server";

export async function getServerSession() {
  try {
    const result = await auth.getSession();
    if (!result || !result.data || !result.data.user) {
      return null;
    }
    return {
      user: result.data.user,
      session: result.data.session,
    };
  } catch {
    return null;
  }
}

export function unauthorizedResponse(message = "Unauthorized") {
  return NextResponse.json({ error: message }, { status: 401 });
}

export function badRequestResponse(message = "Bad request") {
  return NextResponse.json({ error: message }, { status: 400 });
}

export function notFoundResponse(message = "Not found") {
  return NextResponse.json({ error: message }, { status: 404 });
}

export function serverErrorResponse(error, fallback = "Internal server error") {
  console.error("[TeleCloud API Error]:", error?.message || error);
  return NextResponse.json({ error: fallback }, { status: 500 });
}
