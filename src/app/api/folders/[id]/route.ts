import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { deleteFolderFiles } from "@/lib/media";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const body = (await request.json()) as {
    name?: string;
    description?: string;
    coverMediaId?: string | null;
    sortOrder?: number;
    isPublished?: boolean;
  };

  const folder = await prisma.folder.findUnique({ where: { id } });
  if (!folder) {
    return NextResponse.json({ error: "Folder not found" }, { status: 404 });
  }

  const data: {
    name?: string;
    description?: string;
    coverMediaId?: string | null;
    sortOrder?: number;
    isPublished?: boolean;
  } = {};
  if (typeof body.name === "string" && body.name.trim()) {
    data.name = body.name.trim();
  }
  if (typeof body.description === "string") {
    if (body.description.length > 2000) {
      return NextResponse.json({ error: "Description is too long" }, { status: 400 });
    }
    data.description = body.description.trim();
  }
  if (body.sortOrder !== undefined) {
    if (!Number.isInteger(body.sortOrder) || body.sortOrder < 0) {
      return NextResponse.json({ error: "Order must be a non-negative whole number" }, { status: 400 });
    }
    data.sortOrder = body.sortOrder;
  }
  if (body.isPublished !== undefined) {
    if (typeof body.isPublished !== "boolean") {
      return NextResponse.json({ error: "Invalid publish status" }, { status: 400 });
    }
    data.isPublished = body.isPublished;
  }
  if (body.coverMediaId !== undefined) {
    if (body.coverMediaId) {
      const media = await prisma.media.findFirst({
        where: { id: body.coverMediaId, folderId: id },
      });
      if (!media) {
        return NextResponse.json({ error: "Cover media not in this folder" }, { status: 400 });
      }
    }
    data.coverMediaId = body.coverMediaId;
  }

  const updated = await prisma.folder.update({ where: { id }, data });
  return NextResponse.json(updated);
}

export async function DELETE(_request: Request, { params }: Params) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const folder = await prisma.folder.findUnique({ where: { id }, include: { media: true } });
  if (!folder) {
    return NextResponse.json({ error: "Folder not found" }, { status: 404 });
  }

  try {
    for (const media of folder.media) {
      if (media.storageProvider === "cloudinary" && media.storageKey) {
        await deleteCloudinaryAsset(media.type, media.storageKey);
      }
    }
  } catch {
    return NextResponse.json({ error: "Cloudinary could not delete all category media. The category was kept." }, { status: 502 });
  }

  await prisma.folder.delete({ where: { id } });
  await deleteFolderFiles(folder.slug);
  return NextResponse.json({ ok: true });
}
