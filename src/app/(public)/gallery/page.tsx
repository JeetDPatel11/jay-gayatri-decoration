import { FolderCard } from "@/components/folder-card";
import { getFolders } from "@/lib/folders";

export const metadata = { title: "Gallery" };

export default async function GalleryPage() {
  const folders = await getFolders();

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <p className="text-xs uppercase tracking-[0.3em] text-gold-deep">Portfolio</p>
      <h1 className="mt-2 font-serif text-5xl text-maroon">Gallery folders</h1>
      <p className="mt-4 max-w-2xl text-muted">
        Open a folder to browse photos and videos from weddings, receptions, engagements, and more.
      </p>
      {folders.length === 0 ? (
        <p className="mt-10 rounded-sm border border-dashed border-gold/40 bg-white px-6 py-12 text-muted">
          No folders yet. Create them from the admin panel.
        </p>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {folders.map((folder) => (
            <FolderCard key={folder.id} folder={folder} />
          ))}
        </div>
      )}
    </div>
  );
}
