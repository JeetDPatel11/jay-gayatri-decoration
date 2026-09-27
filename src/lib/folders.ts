import { prisma } from "@/lib/prisma";
import { mediaPublicUrl } from "@/lib/media";

export type FolderWithCover = {
  id: string;
  name: string;
  slug: string;
  description: string;
  coverUrl: string | null;
  imageCount: number;
  videoCount: number;
};

export async function getFolders(): Promise<FolderWithCover[]> {
  const folders = await prisma.folder.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: { media: { where: { isPublished: true }, orderBy: [{ sortOrder: "asc" }, { isFeatured: "desc" }, { createdAt: "desc" }] } },
  });

  return folders.map((folder) => {
    const cover = folder.media.find((item) => item.id === folder.coverMediaId);
    const coverImage =
      cover?.type === "image"
        ? cover
        : folder.media.find((item) => item.type === "image");

    return {
      id: folder.id,
      name: folder.name,
      slug: folder.slug,
      description: folder.description,
      coverUrl: coverImage
        ? mediaPublicUrl(folder.slug, coverImage.filename, coverImage)
        : null,
      imageCount: folder.media.filter((item) => item.type === "image").length,
      videoCount: folder.media.filter((item) => item.type === "video").length,
    };
  });
}

export function mediaUrl(slug: string, filename: string) {
  return mediaPublicUrl(slug, filename);
}
