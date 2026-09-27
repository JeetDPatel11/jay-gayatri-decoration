import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { deleteCloudinaryAsset, verifyUploadReceipt, type CloudinaryUploadReceipt } from "@/lib/cloudinary";

export const runtime = "nodejs";
type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const folder = await prisma.folder.findUnique({ where: { id } });
  if (!folder) {
    return NextResponse.json({ error: "Folder not found" }, { status: 404 });
  }

  let body: CloudinaryUploadReceipt;
  try {
    body = await request.json() as CloudinaryUploadReceipt;
  } catch {
    return NextResponse.json({ error: "Invalid upload receipt." }, { status: 400 });
  }
  let verified;
  try {
    verified = await verifyUploadReceipt(body, folder.slug);
  } catch {
    return NextResponse.json({ error: "Cloudinary could not verify the uploaded asset." }, { status: 502 });
  }
  if (!verified) return NextResponse.json({ error: "Cloudinary upload could not be verified or exceeded the allowed file limits." }, { status: 400 });

  let media;
  try {
    media = await prisma.media.create({
      data: {
        folderId: folder.id,
        type: verified.resourceType,
        filename: `${verified.publicId.split("/").at(-1)}.${String(body.format).toLowerCase()}`,
        originalName: verified.originalName,
        mimeType: verified.mimeType,
        storageProvider: "cloudinary",
        storageKey: verified.publicId,
        secureUrl: verified.secureUrl,
      },
    });
  } catch {
    await deleteCloudinaryAsset(verified.resourceType, verified.publicId).catch(() => undefined);
    return NextResponse.json({ error: "Uploaded asset could not be saved to the gallery." }, { status: 500 });
  }
  if (media.type === "image" && !folder.coverMediaId) {
    await prisma.folder.update({ where: { id: folder.id }, data: { coverMediaId: media.id } });
  }
  return NextResponse.json({ created: media }, { status: 201 });
}
