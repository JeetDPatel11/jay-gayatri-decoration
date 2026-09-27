import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { uniqueSlug } from "@/lib/slug";

export async function GET() {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const folders = await prisma.folder.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: { _count: { select: { media: true } } },
  });

  return NextResponse.json(folders);
}

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  let body: { name?: string; description?: string };
  try {
    body = (await request.json()) as { name?: string; description?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  const name = body.name?.trim() ?? "";
  const description = body.description?.trim() ?? "";
  if (!name || name.length > 160 || description.length > 2000) {
    return NextResponse.json({ error: "Enter a name and check the description length" }, { status: 400 });
  }

  const slug = await uniqueSlug(name, async (value) => {
    const existing = await prisma.folder.findUnique({ where: { slug: value } });
    return Boolean(existing);
  });
  const maximum = await prisma.folder.aggregate({ _max: { sortOrder: true } });

  const folder = await prisma.folder.create({
    data: {
      name,
      slug,
      description,
      sortOrder: (maximum._max.sortOrder ?? -1) + 1,
      isPublished: false,
    },
  });

  return NextResponse.json(folder);
}
