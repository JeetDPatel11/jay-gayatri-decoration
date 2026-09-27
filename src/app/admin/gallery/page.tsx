import { CreateFolderForm } from "@/components/create-folder-form";
import { FolderList } from "@/components/folder-list";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Gallery management" };

export default async function AdminGalleryPage() {
  const folders = await prisma.folder.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: { _count: { select: { media: true } } },
  });
  return (
    <div>
      <h1 className="font-serif text-4xl text-maroon">Gallery</h1>
      <p className="mt-1 text-sm text-muted">Manage gallery categories, visibility, order, and media.</p>
      <div className="mt-8 border border-gold/30 bg-white px-5 py-6">
        <h2 className="font-serif text-2xl text-maroon">New category</h2>
        <CreateFolderForm />
      </div>
      <div className="mt-8"><FolderList folders={folders.map((folder) => ({ id: folder.id, name: folder.name, slug: folder.slug, sortOrder: folder.sortOrder, isPublished: folder.isPublished, mediaCount: folder._count.media }))} /></div>
    </div>
  );
}
