import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { deleteMediaFile } from "@/lib/media";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;
  const { id } = await params;
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const media = await prisma.media.findUnique({ where: { id } });
  if (!media) return NextResponse.json({ error: "File not found" }, { status: 404 });
  const data: { isPublished?: boolean; isFeatured?: boolean; sortOrder?: number; caption?: string | null; altText?: string | null } = {};

  for (const field of ["isPublished", "isFeatured"] as const) {
    if (body[field] === undefined) continue;
    if (typeof body[field] !== "boolean") {
      return NextResponse.json({ error: "Invalid media status" }, { status: 400 });
    }
    data[field] = body[field];
  }
  if (body.sortOrder !== undefined) {
    if (!Number.isInteger(body.sortOrder) || Number(body.sortOrder) < 0) {
      return NextResponse.json({ error: "Order must be a non-negative whole number" }, { status: 400 });
    }
    data.sortOrder = Number(body.sortOrder);
  }
  for (const field of ["caption", "altText"] as const) {
    if (body[field] === undefined) continue;
    if (body[field] !== null && typeof body[field] !== "string") {
      return NextResponse.json({ error: "Invalid media text" }, { status: 400 });
    }
    const text = typeof body[field] === "string" ? body[field].trim() : "";
    if (text.length > (field === "caption" ? 500 : 300)) {
      return NextResponse.json({ error: "Media text is too long" }, { status: 400 });
    }
    data[field] = text || null;
  }

  return NextResponse.json(await prisma.media.update({ where: { id }, data }));
}

export async function DELETE(_request: Request, { params }: Params) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const media = await prisma.media.findUnique({
    where: { id },
    include: { folder: true },
  });
  if (!media) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  if (media.storageProvider === "cloudinary" && media.storageKey) {
    try {
      await deleteCloudinaryAsset(media.type, media.storageKey);
    } catch {
      return NextResponse.json({ error: "Cloudinary could not delete this asset." }, { status: 502 });
    }
  }

  await prisma.media.delete({ where: { id } });
  if (media.folder.coverMediaId === id) {
    const nextCover = await prisma.media.findFirst({
      where: { folderId: media.folderId },
      orderBy: { createdAt: "asc" },
    });
    await prisma.folder.update({
      where: { id: media.folderId },
      data: { coverMediaId: nextCover?.id ?? null },
    });
  }
  if (media.storageProvider === "local") await deleteMediaFile(media.folder.slug, media.filename);
  return NextResponse.json({ ok: true });
}
