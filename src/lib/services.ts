import { prisma } from "@/lib/prisma";
import { mediaPublicUrl } from "@/lib/media";

export async function getPublishedServices() {
  const services = await prisma.service.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: { imageMedia: { include: { folder: true } } },
  });

  return services.map((service) => ({
    id: service.id,
    title: service.title,
    slug: service.slug,
    summary: service.summary,
    description: service.description,
    imageUrl:
      service.imageMedia?.isPublished && service.imageMedia.folder.isPublished
        ? mediaPublicUrl(service.imageMedia.folder.slug, service.imageMedia.filename, service.imageMedia)
        : null,
  }));
}
