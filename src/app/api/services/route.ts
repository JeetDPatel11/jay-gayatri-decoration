import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { uniqueSlug } from "@/lib/slug";

export async function GET() {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;
  const services = await prisma.service.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: { imageMedia: { include: { folder: true } } },
  });
  return NextResponse.json(services);
}

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const summary = typeof body.summary === "string" ? body.summary.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  if (!title || title.length > 160 || summary.length > 2000 || description.length > 10000) {
    return NextResponse.json({ error: "Enter a title and check the text lengths" }, { status: 400 });
  }

  const imageMediaId = typeof body.imageMediaId === "string" && body.imageMediaId ? body.imageMediaId : null;
  if (imageMediaId) {
    const media = await prisma.media.findUnique({ where: { id: imageMediaId } });
    if (!media || media.type !== "image") {
      return NextResponse.json({ error: "Choose an existing image" }, { status: 400 });
    }
  }

  const slug = await uniqueSlug(title, async (value) =>
    Boolean(await prisma.service.findUnique({ where: { slug: value } })),
  );
  const maximum = await prisma.service.aggregate({ _max: { sortOrder: true } });
  const service = await prisma.service.create({
    data: {
      title,
      slug,
      summary,
      description,
      imageMediaId,
      sortOrder: (maximum._max.sortOrder ?? -1) + 1,
      isPublished: false,
    },
  });
  return NextResponse.json(service, { status: 201 });
}
