import { notFound } from "next/navigation";
import { ServiceForm } from "@/components/service-form";
import { prisma } from "@/lib/prisma";

type Props = { params: Promise<{ id: string }> };

export default async function EditServicePage({ params }: Props) {
  const { id } = await params;
  const [service, media] = await Promise.all([
    prisma.service.findUnique({ where: { id } }),
    prisma.media.findMany({ where: { type: "image" }, include: { folder: true }, orderBy: { createdAt: "desc" } }),
  ]);
  if (!service) notFound();
  const images = media.map((item) => ({ id: item.id, label: `${item.originalName} · ${item.folder.name}` }));
  return (
    <div>
      <h1 className="font-serif text-4xl text-maroon">Edit service</h1>
      <div className="mt-8"><ServiceForm service={{ id: service.id, title: service.title, summary: service.summary, description: service.description, imageMediaId: service.imageMediaId, sortOrder: service.sortOrder, isPublished: service.isPublished }} images={images} /></div>
    </div>
  );
}
