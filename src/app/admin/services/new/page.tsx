import { ServiceForm } from "@/components/service-form";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Add service" };

export default async function NewServicePage() {
  const media = await prisma.media.findMany({ where: { type: "image" }, include: { folder: true }, orderBy: { createdAt: "desc" } });
  const images = media.map((item) => ({ id: item.id, label: `${item.originalName} · ${item.folder.name}` }));
  return (
    <div>
      <h1 className="font-serif text-4xl text-maroon">Add service</h1>
      <p className="mt-1 text-sm text-muted">New services start as drafts.</p>
      <div className="mt-8"><ServiceForm service={{ title: "", summary: "", description: "", imageMediaId: null, sortOrder: 0, isPublished: false }} images={images} /></div>
    </div>
  );
}
