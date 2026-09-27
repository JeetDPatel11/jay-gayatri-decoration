import { NextResponse } from "next/server";
import { MAX_UPLOAD_BYTES } from "@/config/site";
import { createUploadSignature, getCloudinaryConfig, uploadTypeForMime } from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;
  if (!getCloudinaryConfig()) {
    return NextResponse.json({ error: "Cloudinary storage is not configured on the server." }, { status: 503 });
  }

  let body: { folderId?: unknown; mimeType?: unknown; size?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  if (typeof body.folderId !== "string" || typeof body.mimeType !== "string" || !Number.isInteger(body.size)) {
    return NextResponse.json({ error: "Choose a valid image or video file." }, { status: 400 });
  }
  if (Number(body.size) < 1 || Number(body.size) > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: `Each file must be smaller than ${MAX_UPLOAD_BYTES / (1024 * 1024)}MB.` }, { status: 400 });
  }
  const resourceType = uploadTypeForMime(body.mimeType);
  if (!resourceType) return NextResponse.json({ error: "Unsupported image or video format." }, { status: 400 });

  const folder = await prisma.folder.findUnique({ where: { id: body.folderId }, select: { slug: true } });
  if (!folder) return NextResponse.json({ error: "Gallery category not found." }, { status: 404 });
  const signature = createUploadSignature(folder.slug, resourceType);
  if (!signature) return NextResponse.json({ error: "Cloudinary storage is not configured on the server." }, { status: 503 });
  return NextResponse.json(signature, { headers: { "Cache-Control": "no-store" } });
}
