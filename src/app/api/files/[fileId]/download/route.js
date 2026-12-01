import { NextResponse } from "next/server";
import sharp from "sharp";
import { getDb } from "@/lib/db";
import { ensureSchema, logActivity, logUsage } from "@/lib/schema";
import {
  getServerSession,
  unauthorizedResponse,
  notFoundResponse,
  serverErrorResponse,
} from "@/lib/auth/session";
import { getValidAccessToken, downloadDriveFile } from "@/lib/googleDrive";

export async function GET(request, context) {
  try {
    await ensureSchema();
    const { fileId } = await context.params;
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");
    const forceDownload = searchParams.get("download") === "1";

    const sql = getDb();
    let file = null;

    if (token) {
      const cleanToken = token.replace(/\.[a-z0-9]{1,10}$/i, "");
      const [shared] = await sql`
        SELECT * FROM files
        WHERE id = ${fileId} AND share_token = ${cleanToken} AND is_public = TRUE
      `;
      if (
        shared?.share_expires_at &&
        new Date(shared.share_expires_at).getTime() < Date.now()
      ) {
        return NextResponse.json(
          { error: "Share link has expired" },
          { status: 410 }
        );
      }
      file = shared || null;
    }

    if (!file) {
      const authData = await getServerSession();
      if (!authData) return unauthorizedResponse();
      const [owned] = await sql`
        SELECT * FROM files WHERE id = ${fileId} AND user_id = ${authData.user.id}
      `;
      file = owned || null;
    }

    if (!file) return notFoundResponse("File not found");

    if (!file.drive_file_id || !file.drive_connection_id) {
      return NextResponse.json(
        { error: "File is not backed by a connected Google Drive account" },
        { status: 404 }
      );
    }

    const [driveConn] = await sql`
      SELECT * FROM google_drive_connections WHERE id = ${file.drive_connection_id}
    `;
    if (!driveConn) return notFoundResponse("Google Drive connection not found");

    const accessToken = await getValidAccessToken(driveConn);
    const driveRes = await downloadDriveFile(accessToken, file.drive_file_id);

    await logUsage({
      userId: file.user_id,
      projectId: file.project_id,
      endpoint: `/api/files/${fileId}/download`,
      method: "GET",
      statusCode: 200,
      bytesDownloaded: Number(file.size_bytes || 0),
    });

    await logActivity({
      userId: file.user_id,
      projectId: file.project_id,
      action: "file.served",
      resourceType: "file",
      resourceId: fileId,
      details: `Served "${file.name}"`,
    });

    const disposition = forceDownload ? "attachment" : "inline";
    const w = searchParams.get("w") ? Math.min(4000, Math.max(1, Number(searchParams.get("w")))) : null;
    const h = searchParams.get("h") ? Math.min(4000, Math.max(1, Number(searchParams.get("h")))) : null;
    const q = searchParams.get("q") ? Math.min(100, Math.max(1, Number(searchParams.get("q")))) : 80;
    const f = searchParams.get("f")?.toLowerCase();

    const isImage = file.mime_type?.startsWith("image/");
    const hasTransform = isImage && !forceDownload && (w || h || f || searchParams.has("q"));

    if (hasTransform) {
      const arrayBuf = await driveRes.arrayBuffer();
      let pipeline = sharp(Buffer.from(arrayBuf));
      if (w || h) {
        pipeline = pipeline.resize(w || null, h || null, { fit: "cover" });
      }
      let outMime = file.mime_type;
      if (f === "webp") {
        pipeline = pipeline.webp({ quality: q });
        outMime = "image/webp";
      } else if (f === "avif") {
        pipeline = pipeline.avif({ quality: q });
        outMime = "image/avif";
      } else if (f === "jpeg" || f === "jpg") {
        pipeline = pipeline.jpeg({ quality: q });
        outMime = "image/jpeg";
      } else if (f === "png") {
        pipeline = pipeline.png({ quality: q });
        outMime = "image/png";
      }
      const transformed = await pipeline.toBuffer();
      return new NextResponse(transformed, {
        status: 200,
        headers: {
          "Content-Type": outMime,
          "Content-Disposition": `inline; filename="${encodeURIComponent(file.name)}"`,
          "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
          ETag: `"${file.id}-${w || 0}-${h || 0}-${q}-${f || "orig"}"`,
        },
      });
    }

    return new NextResponse(driveRes.body, {
      status: 200,
      headers: {
        "Content-Type": file.mime_type || "application/octet-stream",
        "Content-Disposition": `${disposition}; filename="${encodeURIComponent(file.name)}"`,
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
        ETag: `"${file.id}"`,
      },
    });
  } catch (error) {
    return serverErrorResponse(error, "Failed to serve file");
  }
}
