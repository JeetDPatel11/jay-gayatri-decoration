import Link from "next/link";
import type { FolderWithCover } from "@/lib/folders";

export function FolderCard({ folder }: { folder: FolderWithCover }) {
  const count = `${folder.imageCount} photos · ${folder.videoCount} videos`;

  return (
    <Link
      href={`/gallery/${folder.slug}`}
      className="group overflow-hidden rounded-sm border border-gold/30 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="aspect-[4/3] bg-ivory-dark">
        {folder.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={folder.coverUrl}
            alt={folder.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-6 text-center text-sm text-muted">
            Photos and videos will appear here after upload
          </div>
        )}
      </div>
      <div className="px-4 py-4">
        <h3 className="font-serif text-2xl text-maroon">{folder.name}</h3>
        {folder.description ? (
          <p className="mt-1 text-sm text-muted">{folder.description}</p>
        ) : null}
        <p className="mt-2 text-xs uppercase tracking-[0.16em] text-gold-deep">{count}</p>
      </div>
    </Link>
  );
}
