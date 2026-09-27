import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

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

  const current = await prisma.service.findUnique({ where: { id } });
  if (!current) return NextResponse.json({ error: "Service not found" }, { status: 404 });

  const data: {
    title?: string;
    summary?: string;
    description?: string;
    imageMediaId?: string | null;
    sortOrder?: number;
    isPublished?: boolean;
  } = {};
  if (body.title !== undefined) {
    if (typeof body.title !== "string" || !body.title.trim() || body.title.trim().length > 160) {
      return NextResponse.json({ error: "Enter a valid title" }, { status: 400 });
    }
    data.title = body.title.trim();
  }
  for (const field of ["summary", "description"] as const) {
    if (body[field] === undefined) continue;
    const limit = field === "summary" ? 2000 : 10000;
    if (typeof body[field] !== "string" || body[field].length > limit) {
      return NextResponse.json({ error: "Check the entered text" }, { status: 400 });
    }
    data[field] = body[field].trim();
  }
  if (body.imageMediaId !== undefined) {
    if (body.imageMediaId !== null && typeof body.imageMediaId !== "string") {
      return NextResponse.json({ error: "Invalid image selection" }, { status: 400 });
    }
    const mediaId = body.imageMediaId || null;
    if (mediaId) {
      const media = await prisma.media.findUnique({ where: { id: mediaId } });
      if (!media || media.type !== "image") {
        return NextResponse.json({ error: "Choose an existing image" }, { status: 400 });
      }
    }
    data.imageMediaId = mediaId;
  }
  if (body.sortOrder !== undefined) {
    if (!Number.isInteger(body.sortOrder) || Number(body.sortOrder) < 0) {
      return NextResponse.json({ error: "Order must be a non-negative whole number" }, { status: 400 });
    }
    data.sortOrder = Number(body.sortOrder);
  }
  if (body.isPublished !== undefined) {
    if (typeof body.isPublished !== "boolean") {
      return NextResponse.json({ error: "Invalid publish status" }, { status: 400 });
    }
    data.isPublished = body.isPublished;
  }

  return NextResponse.json(await prisma.service.update({ where: { id }, data }));
}

export async function DELETE(_request: Request, { params }: Params) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;
  const { id } = await params;
  const service = await prisma.service.findUnique({ where: { id }, select: { id: true } });
  if (!service) return NextResponse.json({ error: "Service not found" }, { status: 404 });
  await prisma.service.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
