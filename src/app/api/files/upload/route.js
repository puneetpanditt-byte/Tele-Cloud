import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSchema, logActivity, logUsage } from "@/lib/schema";
import {
  getServerSession,
  unauthorizedResponse,
  badRequestResponse,
  notFoundResponse,
  serverErrorResponse,
} from "@/lib/auth/session";
import {
  isAllowedMimeType,
  MAX_FILE_SIZE_BYTES,
  checkRateLimit,
} from "@/lib/security";
import {
  getValidAccessToken,
  uploadFileToDrive,
  findOrCreateDriveFolder,
} from "@/lib/googleDrive";

function categorizeMime(mimeType) {
  if (!mimeType) return "other";
  if (mimeType.startsWith("image/")) return "images";
  if (mimeType.startsWith("video/")) return "videos";
  if (mimeType.startsWith("audio/")) return "audio";
  if (mimeType === "application/pdf") return "pdfs";
  if (
    mimeType.includes("zip") ||
    mimeType.includes("tar") ||
    mimeType.includes("rar")
  )
    return "archives";
  if (
    mimeType.includes("document") ||
    mimeType.includes("word") ||
    mimeType.includes("excel") ||
    mimeType.includes("text") ||
    mimeType.includes("csv")
  )
    return "documents";
  return "other";
}

export async function POST(request) {
  try {
    const authData = await getServerSession();
    if (!authData) return unauthorizedResponse();

    const rl = checkRateLimit(`files:upload:${authData.user.id}`, 30, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }

    await ensureSchema();
    const formData = await request.formData();
    const file = formData.get("file");
    const projectId = formData.get("projectId");
    const folderId = formData.get("folderId") || null;

    if (!file || typeof file === "string") {
      return badRequestResponse("File is required");
    }
    if (!projectId) {
      return badRequestResponse("projectId is required");
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return badRequestResponse("File exceeds maximum allowed size (100 MB)");
    }
    if (!isAllowedMimeType(file.type)) {
      return badRequestResponse(`Unsupported file type: ${file.type || "unknown"}`);
    }

    const sql = getDb();
    const [project] = await sql`
      SELECT id, name FROM projects WHERE id = ${projectId} AND user_id = ${authData.user.id}
    `;
    if (!project) return notFoundResponse("Project not found");

    // Check assigned Google Drive connection
    const [driveAssignment] = await sql`
      SELECT pdc.drive_folder_id, g.*
      FROM project_drive_connections pdc
      JOIN google_drive_connections g ON g.id = pdc.drive_connection_id
      WHERE pdc.project_id = ${projectId} AND g.user_id = ${authData.user.id}
      ORDER BY pdc.is_default DESC
      LIMIT 1
    `;

    let driveFileId = null;
    let driveConnectionId = null;

    const category = categorizeMime(file.type || "application/octet-stream");

    if (driveAssignment) {
      driveConnectionId = driveAssignment.id;
      try {
        const accessToken = await getValidAccessToken(driveAssignment);
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const projectParentId =
          driveAssignment.drive_folder_id ||
          driveAssignment.root_folder_id ||
          null;
        const categoryFolder = await findOrCreateDriveFolder(
          accessToken,
          category,
          projectParentId
        );

        const uploaded = await uploadFileToDrive(accessToken, {
          name: file.name,
          mimeType: file.type || "application/octet-stream",
          buffer,
          parentFolderId: categoryFolder.id,
        });
        driveFileId = uploaded.id;
      } catch (driveErr) {
        return NextResponse.json(
          { error: driveErr?.message || "Google Drive upload failed" },
          { status: 502 }
        );
      }
    }

    const [savedFile] = await sql`
      INSERT INTO files (
        user_id, project_id, folder_id, drive_connection_id,
        drive_file_id, name, original_name, mime_type, category, size_bytes
      )
      VALUES (
        ${authData.user.id}, ${projectId}, ${folderId}, ${driveConnectionId},
        ${driveFileId}, ${file.name}, ${file.name}, ${file.type}, ${category}, ${file.size}
      )
      RETURNING *
    `;

    await logUsage({
      userId: authData.user.id,
      projectId,
      endpoint: "/api/files/upload",
      method: "POST",
      statusCode: 201,
      bytesUploaded: file.size,
    });

    await logActivity({
      userId: authData.user.id,
      projectId,
      action: "file.uploaded",
      resourceType: "file",
      resourceId: savedFile.id,
      details: `Uploaded "${file.name}" (${(file.size / 1024).toFixed(1)} KB)`,
    });

    return NextResponse.json({ file: savedFile }, { status: 201 });
  } catch (error) {
    return serverErrorResponse(error, "Failed to upload file");
  }
}
