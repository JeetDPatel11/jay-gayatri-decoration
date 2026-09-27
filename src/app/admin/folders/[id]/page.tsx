import { notFound } from "next/navigation";
import { FolderManager } from "@/components/folder-manager";
import { prisma } from "@/lib/prisma";
import { mediaPublicUrl } from "@/lib/media";

type Props = { params: Promise<{ id: string }> };

export default async function AdminFolderPage({ params }: Props) {
  const { id } = await params;
  const folder = await prisma.folder.findUnique({
    where: { id },
    include: { media: { orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] } },
  });
  if (!folder) {
    notFound();
  }

  return (
    <FolderManager
      folder={{
        id: folder.id,
        name: folder.name,
        slug: folder.slug,
        description: folder.description,
        sortOrder: folder.sortOrder,
        isPublished: folder.isPublished,
        coverMediaId: folder.coverMediaId,
        media: folder.media.map((item) => ({
          id: item.id,
          type: item.type,
          originalName: item.originalName,
          caption: item.caption,
          altText: item.altText,
          sortOrder: item.sortOrder,
          isPublished: item.isPublished,
          isFeatured: item.isFeatured,
          url: mediaPublicUrl(folder.slug, item.filename, item),
        })),
      }}
    />
  );
}
